const { exec } = require('child_process');

// Helper to run commands
function runCommand(command) {
  return new Promise((resolve, reject) => {
    exec(command, (error, stdout, stderr) => {
      if (error) {
        reject(error);
      } else {
        resolve(stdout);
      }
    });
  });
}

// Create namespace
async function createNamespace(namespace) {
  await runCommand(`kubectl create namespace ${namespace}`);
}

// Delete namespace
async function deleteNamespace(namespace) {
  await runCommand(`kubectl delete namespace ${namespace}`);
}

// Check if namespace exists
async function namespaceExists(namespace) {
  try {
    await runCommand(`kubectl get namespace ${namespace}`);
    return true;
  } catch (error) {
    return false;
  }
}

// Check if pods are ready
async function checkPodsReady(namespace) {
  try {
    const output = await runCommand(`kubectl get pods -n ${namespace} -o json`);
    const pods = JSON.parse(output);
    
    if (!pods.items || pods.items.length === 0) {
      return { ready: false, reason: 'No pods found' };
    }
    
    const allReady = pods.items.every(pod => 
      pod.status.phase === 'Running' && 
      pod.status.conditions.some(c => c.type === 'Ready' && c.status === 'True')
    );
    
    return { ready: allReady, reason: allReady ? 'All pods ready' : 'Pods starting' };
  } catch (error) {
    return { ready: false, reason: error.message };
  }
}

module.exports = { createNamespace, deleteNamespace, namespaceExists, checkPodsReady, runCommand };
