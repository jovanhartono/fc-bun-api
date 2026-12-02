import * as migration_20261202_071831_initial from './20261202_071831_initial';

export const migrations = [
  {
    up: migration_20261202_071831_initial.up,
    down: migration_20261202_071831_initial.down,
    name: '20261202_071831_initial'
  },
];
