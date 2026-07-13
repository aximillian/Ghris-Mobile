import {Logger} from '../infrastructure/logger/Logger';
import {HttpClient} from '../infrastructure/http/HttpClient';
import {AuthModule} from './modules/AuthModule';
import {RoleModule} from './modules/RoleModule';
import {ProjectModule} from './modules/ProjectModule';
import {AttendanceModule} from './modules/AttendanceModule';
import {LeaveModule} from './modules/LeaveModule';
import {ReimbursementModule} from './modules/ReimbursementModule';
import {FeedbackModule} from './modules/FeedbackModule';
import {DashboardModule} from './modules/DashboardModule';
import {DocumentModule} from './modules/DocumentModule';

export class Container {
  services = new Map();
  factories = new Map();

  register(name, factory) {
    Logger.debug(`📦 Registering service: ${name}`);
    this.factories.set(name, factory);
  }

  resolve(name) {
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
  get(name) {
    return this.resolve(name);
  }

  has(name) {
    return this.factories.has(name) || this.services.has(name);
  }

  clear() {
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
AuthModule.register(container);
RoleModule.register(container);
ProjectModule.register(container);
AttendanceModule.register(container);
LeaveModule.register(container);
ReimbursementModule.register(container);
FeedbackModule.register(container);
DashboardModule.register(container);
DocumentModule.register(container);

Logger.info('✅ DI Container initialized successfully');

// Export as both container and diContainer for compatibility
export const diContainer = container;
export {container};
export default diContainer;
