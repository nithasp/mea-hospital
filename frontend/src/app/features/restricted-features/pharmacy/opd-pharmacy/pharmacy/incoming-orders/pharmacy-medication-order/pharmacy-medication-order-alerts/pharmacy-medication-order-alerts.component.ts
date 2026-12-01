import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { IPatientOrderAlert, IPatientOrderCheckHistory } from '@shared/models/interfaces/http/IPatientOrderCheckHistory';

@Component({
  selector: 'app-pharmacy-medication-order-alerts',
  templateUrl: './pharmacy-medication-order-alerts.component.html',
  styleUrls: ['./pharmacy-medication-order-alerts.component.scss']
})
export class PharmacyMedicationOrderAlertsComponent implements OnChanges {
	@Input() alerts: IPatientOrderCheckHistory[];

	@Output() alertClicked: EventEmitter<IPatientOrderCheckHistory> = new EventEmitter<IPatientOrderCheckHistory>();

	public displayAlerts: IPatientOrderCheckHistory[];

	ngOnChanges(changes: SimpleChanges): void {
		if(changes["alerts"]) {
			this.displayAlerts = this.alerts?.filter(row => !!row?.notify) ?? [];
		}
	}

}
