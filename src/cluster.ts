// lastbalanserare en server per cpu-kärna.
import cluster from 'node:cluster';
import os from 'node:os';

const coreCount = os.availableParallelism();

const startNewWorker = () => {
  cluster.fork();
};
if (cluster.isPrimary) {
  console.log('startar', coreCount, 'server');
  for (let workerNumber = 0; workerNumber < coreCount; workerNumber++) {
    startNewWorker();
  }
  cluster.on('exit', startNewWorker);
} else {
  await import('./server.js');
}
