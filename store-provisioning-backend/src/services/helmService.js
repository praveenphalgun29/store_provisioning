const fs = require('fs');
const { runCommand } = require('./k8sService');

// Install Helm chart
async function installChart(releaseName, namespace, valuesFile) {
  const command = `helm install ${releaseName} bitnami/wordpress -f ${valuesFile} -n ${namespace}`;
  await runCommand(command);
}

// Uninstall Helm release
async function uninstallRelease(releaseName, namespace) {
  const command = `helm uninstall ${releaseName} -n ${namespace}`;
  await runCommand(command);
}

// Generate Helm values file
function generateValuesFile(storeId, config) {
  // Get Minikube IP (you'll pass this or hardcode)
  const minikubeIp = config.minikubeIp || '127.0.0.1'; 
  const hostname = `${storeId}.${minikubeIp}.nip.io`;
  
  const valuesContent = `
wordpressUsername: admin
wordpressPassword: ${config.adminPassword}
wordpressBlogName: "${config.name}"

# Ingress Configuration
ingress:
  enabled: true
  ingressClassName: nginx
  hostname: ${hostname}
  path: /
  pathType: Prefix

mariadb:
  auth:
    rootPassword: root-${storeId}
    database: wordpress_db
    username: wp_user
    password: db-${storeId}
  primary:
    persistence:
      enabled: true
      size: 2Gi

persistence:
  enabled: true
  size: 2Gi

service:
  type: ClusterIP

resources:
  requests:
    memory: "256Mi"
    cpu: "250m"
  limits:
    memory: "512Mi"
    cpu: "500m"
`;
  
  const valuesFile = `values-${storeId}.yaml`;
  fs.writeFileSync(valuesFile, valuesContent);
  return valuesFile;
}


module.exports = { installChart, uninstallRelease, generateValuesFile };
