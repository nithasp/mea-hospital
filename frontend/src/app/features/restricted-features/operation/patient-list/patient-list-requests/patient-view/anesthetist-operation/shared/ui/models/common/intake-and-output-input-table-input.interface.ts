import { IMonitoringInputTableInput } from "./monitoring-input-table-input.interface";

export interface IIntakeAndOutputInputTableInput {
  intake: IMonitoringInputTableInput;
  outputData: IMonitoringInputTableInput;
}