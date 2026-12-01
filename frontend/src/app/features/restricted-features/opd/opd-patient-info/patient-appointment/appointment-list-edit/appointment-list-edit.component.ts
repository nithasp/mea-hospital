import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { PatientAppointmentForm } from '@shared/models/forms/patient-appointment.form';
import { PatientOrderForm } from '@shared/models/forms/patient-order.form';
import { PatientAppointmentPayload } from '@shared/models/payload/patient-appointment.payload';
import { DiagnosisViewModel } from '@shared/models/view/examination-note.view';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { PatientAppointmentWrapperService } from '@shared/services/local-services/wrapper/patient-appointment-wrapper.service';
import { DrawerComponent } from '@ui/drawer/drawer.component';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-appointment-list-edit',
  templateUrl: './appointment-list-edit.component.html',
  styleUrls: ['./appointment-list-edit.component.scss']
})
export class AppointmentListEditComponent extends BaseComponent {

  @ViewChild("appoinmentListEditDrawer") appoinmentListEditDrawer: DrawerComponent;
  @Input() principalDiagnosis: DiagnosisViewModel | null;
  @Output() listUpdateEmit: EventEmitter<boolean> = new EventEmitter<boolean>();

  public formState$: Subject<{ isReset?: boolean, isUpdate?: boolean }> = new Subject<{ isReset?: boolean, isUpdate?: boolean }>();

  public enableFormComponent: boolean = false;
  public patientAppointmentForm: FormGroup<PatientAppointmentForm>;
  public patientOrderForm: FormGroup<PatientOrderForm>;
  public appointmentTypeOptions: Array<AutoCompleteOption<any>>;
  public appointmentSourceOptions: Array<AutoCompleteOption<any>>;
  public leadSourceOptions: Array<AutoCompleteOption<any>>;
  public selectedPatientAppIndex: number = -1;
	public isRecreate: boolean = false;

  constructor(
    private patientAppointmentWrapperService: PatientAppointmentWrapperService,
    private translocoService: TranslocoService,
    private utilityService: UtilityService,
  ) {
    super();
  }

  public toggleDrawer() {
    this.appoinmentListEditDrawer.toggle();
  }

  public closeDrawer() {
		this.isRecreate = false;
    this.enableFormComponent = false;
    this.toggleDrawer();
  }

  public updatePatientAppointment(event: { payload: PatientAppointmentPayload, patientOrderFormValue: any }) {
		if(this.isRecreate) {
			this.patientAppointmentWrapperService
				.createPatientAppointment([event.payload])
				.pipe(
					this.pickFirstOrUntil(),
				)
				.subscribe({
					next: response => {
						this.closeDrawer();
						const message = this.translocoService.translate("appointment_recreated_successfully", {}, "opd");
						this.utilityService.showSnackBarCloseLabel(message);
						this.listUpdateEmit.emit(true);
					},
					error: err => this.utilityService.displayErrorSnackbar(err?.error?.data)
				});
		} else {
			this.patientAppointmentWrapperService
				.updatePatientAppointment(event.payload)
				.pipe(
					this.pickFirstOrUntil(),
				)
				.subscribe({
					next: response => {
						this.closeDrawer();
						const message = this.translocoService.translate("appointment_updated_successfully", {}, "opd");
						this.utilityService.showSnackBarCloseLabel(message);
						this.listUpdateEmit.emit(true);
					},
					error: err => this.utilityService.displayErrorSnackbar(err?.error?.data)
				});
		}
  }

}

