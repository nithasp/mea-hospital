import { InjectionToken } from "@angular/core";
import { IFixedRowColumnInputTable, IInputTable } from "../models/common";
import { FormGroup } from "@angular/forms";
import { IMonitoringInputTableForm } from "../models/forms";

export const MONITORING_INPUT_TABLE_TOKEN = new InjectionToken<IFixedRowColumnInputTable<FormGroup<IMonitoringInputTableForm>["value"]>>('monitoring-input-table-token')