// Fonctions partagées par les 3 pipelines PhoneWise.
// Chargées dans chaque Jenkinsfile avec : common = load 'jenkins/common.groovy'
import groovy.transform.Field

// Statut de chaque stage (PASSED / FAILED), utilisé pour le rapport de pipeline
@Field Map results = [:]

// Exécute le corps d'un stage et mémorise son statut
def track(String name, Closure body) {
    echo "==================== ${name} ===================="
    try {
        body()
        results[name] = 'PASSED'
    } catch (err) {
        results[name] = 'FAILED'
        throw err
    }
}

// Informations sur l'environnement d'exécution (versions des outils)
def setup() {
    bat '''
        (
          echo Job    : %JOB_NAME% #%BUILD_NUMBER%
          echo Noeud  : %NODE_NAME%
          docker --version
          docker compose version
          git --version
        ) > reports\\environment.txt
        type reports\\environment.txt
    '''
    bat 'docker info > nul || (echo Docker Desktop ne repond pas & exit /b 1)'
}

// Construit l'image finale (target runtime) pour une version de Node donnée.
// Le log complet est conservé dans reports/build-nodeXX.log, la taille de l'image et la durée dans reports/image-nodeXX.txt
def buildImage(String nodeVersion, String imageTag) {
    def log = "reports\\build-node${nodeVersion}.log"
    long start = System.currentTimeMillis()
    int status = bat(returnStatus: true,
        script: "docker build --progress=plain --build-arg NODE_VERSION=${nodeVersion} --target runtime -t ${imageTag} . > ${log} 2>&1")
    long seconds = (System.currentTimeMillis() - start) / 1000
    bat "powershell -NoProfile -Command \"Get-Content '${log}' -Tail 15\""
    if (status != 0) {
        error("Build de l'image avec Node ${nodeVersion} en echec (voir ${log})")
    }
    bat "docker image inspect ${imageTag} --format \"Image ${imageTag} : {{.Size}} octets\" > reports\\image-node${nodeVersion}.txt"
    bat "echo Duree du build Node ${nodeVersion} : ${seconds} s >> reports\\image-node${nodeVersion}.txt"
    bat "type reports\\image-node${nodeVersion}.txt"
}

// Lance les tests Jest dans un conteneur (étape "test" du Dockerfile)
def runTests(String nodeVersion) {
    int status = bat(returnStatus: true,
        script: "docker build --progress=plain --build-arg NODE_VERSION=${nodeVersion} --target test . > reports\\tests.log 2>&1")
    bat 'findstr /C:"Tests:" /C:"PASS" /C:"FAIL" reports\\tests.log || ver > nul'
    if (status != 0) {
        error('Tests automatises en echec (voir reports/tests.log)')
    }
}

// Démarre l'application et MySQL ; --wait attend que les healthchecks soient au vert
def runApp() {
    int status = bat(returnStatus: true, script: 'docker compose up -d --no-build --wait --wait-timeout 180')
    bat 'docker compose ps > reports\\containers.txt & type reports\\containers.txt'
    if (status != 0) {
        bat 'docker compose logs --no-color > reports\\compose.log 2>&1'
        error('Les conteneurs ne sont pas devenus sains (voir reports/compose.log)')
    }
}

def smokeTest() {
    bat 'powershell -NoProfile -ExecutionPolicy Bypass -File scripts\\smoke.ps1 -BaseUrl http://localhost:%APP_PORT% -OutFile reports\\smoke-result.txt'
}

// Arrête les conteneurs, supprime le volume de test et les images temporaires.
// returnStatus : le nettoyage ne doit jamais faire échouer le pipeline.
def cleanup(List images) {
    bat(returnStatus: true, script: 'docker compose logs --no-color > reports\\compose.log 2>&1')
    bat(returnStatus: true, script: 'docker compose down -v --remove-orphans')
    images.each { img -> bat(returnStatus: true, script: "docker image rm -f ${img}") }
    bat(returnStatus: true, script: 'docker image prune -f')
}

// Rapport de pipeline : statut de chaque stage + résultat global.
// show = false : le fichier est écrit sans être affiché (le rapport final n'est affiché qu'une fois, dans post)
def writeReport(String pipelineName, List stages, boolean show = true) {
    def lines = []
    lines << 'RAPPORT DE PIPELINE - PhoneWise'
    lines << "Pipeline : ${pipelineName}"
    lines << "Job      : ${env.JOB_NAME} #${env.BUILD_NUMBER}"
    if (env.CHANGE_ID) {
        lines << "Pull Request : #${env.CHANGE_ID} (${env.CHANGE_BRANCH} -> ${env.CHANGE_TARGET})"
    } else if (env.TAG_NAME) {
        lines << "Tag      : ${env.TAG_NAME}"
    } else {
        lines << "Branche  : ${env.BRANCH_NAME}"
    }
    lines << "Commit   : ${env.GIT_COMMIT ?: 'inconnu'}"
    lines << "Duree    : ${currentBuild.durationString.replace(' and counting', '')}"
    lines << ''
    lines << "${'STAGE'.padRight(22)}STATUT"
    lines << '-' * 34
    stages.each { s -> lines << "${s.padRight(22)}${results[s] ?: 'NOT RUN'}" }
    lines << ''
    def failed = results.values().any { it.startsWith('FAILED') }
    lines << "RESULTAT GLOBAL : ${failed ? 'FAILED' : 'PASSED'}"
    writeFile file: 'reports/pipeline-report.txt', text: lines.join('\r\n') + '\r\n'
    if (show) {
        echo lines.join('\n')
    }
}

return this
