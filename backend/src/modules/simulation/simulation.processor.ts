import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { SimulationService } from './simulation.service';

@Processor('simulation')
export class SimulationProcessor extends WorkerHost {
  constructor(private simulationService: SimulationService) {
    super();
  }

  async process(job: Job) {
    if (job.name === 'tick') {
      await this.simulationService.processSimulationTick();
    }
  }
}
