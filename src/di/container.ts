import { Logger } from '../infrastructure/logger/Logger';
import { HttpClient } from '../infrastructure/http/HttpClient';
import { registerAuthModule } from './modules/AuthModule';
import { registerRoleModule } from './modules/RoleModule';
import { registerProjectModule } from './modules/ProjectModule';
import { registerAttendanceModule } from './modules/AttendanceModule';
import { LeaveModule } from './modules/LeaveModule';
import { ReimbursementModule } from './modules/ReimbursementModule';
import { registerFeedbackModule } from './modules/FeedbackModule';
import { registerDashboardModule } from './modules/DashboardModule';

type Factory<T> = () => T;

export class Container {
  private services: Map<string, any> = new Map();
  private factories: Map<string, Factory<any>> = new Map();

  register<T>(name: string, factory: Factory<T>): void {
    Logger.debug(`📦 Registering service: ${name}`);
    this.factories.set(name, factory);
  }

  resolve<T>(name: string): T {
    // Check if already instantiated
    if (this.services.has(name)) {
      return this.services.get(name);
    }

    // Get factory
    const factory = this.factories.get(name);
    if (!factory) {
      throw new Error(`Service ${name} not found in container`);
    }

    // Create instance
    const instance = factory();
    
    // Cache instance (singleton)
    this.services.set(name, instance);
    
    return instance;
  }

  // Alias for resolve to support get() method
  get<T>(name: string): T {
    return this.resolve<T>(name);
  }

  has(name: string): boolean {
    return this.factories.has(name) || this.services.has(name);
  }

  clear(): void {
    this.services.clear();
    this.factories.clear();
    Logger.debug('🗑️ Container cleared');
  }
}

// Create container instance
const container = new Container();

// Initialize infrastructure services
Logger.info('🔧 Initializing DI Container...');

// Register HttpClient
container.register('HttpClient', () => {
  Logger.debug('🔧 Creating HttpClient');
  return new HttpClient();
});

// Register modules
registerAuthModule(container);
registerRoleModule(container);
registerProjectModule(container);
registerAttendanceModule(container);
LeaveModule.register(container);
ReimbursementModule.register(container);
registerFeedbackModule(container);
registerDashboardModule(container);

Logger.info('✅ DI Container initialized successfully');

// Export as both container and diContainer for compatibility
export const diContainer = container;
export { container };
export default diContainer;