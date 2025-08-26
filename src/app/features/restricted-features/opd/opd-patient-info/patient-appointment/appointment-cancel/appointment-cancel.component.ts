import { Component, Inject, OnInit } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { PatientAppointmentWrapperService } from '@shared/services/local-services/wrapper/patient-appointment-wrapper.service';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-appointment-cancel',
  templateUrl: './appointment-cancel.component.html',
  styleUrls: ['./appointment-cancel.component.scss']
})
export class AppointmentCancelComponent extends BaseComponent implements OnInit {
  public reasonControl = new FormControl("", Validators.required);
  public isDeleting: boolean;

  constructor(
    private matDialogRef: MatDialogRef<AppointmentCancelComponent>,
    private patientAppointmentWrapperService: PatientAppointmentWrapperService,
    private translocoService: TranslocoService,
    private utilityService: UtilityService,
    @Inject(MAT_DIALOG_DATA)
    public data: {
      apppointmentId: number;
    }
  ) {
    super();
  }

  ngOnInit() {
  }

  public submitCancel() {
    if (this.reasonControl.invalid) {
      this.reasonControl.markAllAsTouched();
      return;
    } 

    this.cancelPatientAppointment();
  }

  private cancelPatientAppointment() {
    const payload: { note: string } = { note: this.reasonControl.value ?? "" };
    this.isDeleting = true;
    this.patientAppointmentWrapperService
      .cancelPatientAppointment(this.data.apppointmentId, payload)
      .pipe(
        this.pickFirstOrUntil(),
        finalize(() => (this.isDeleting = false))
      )
      .subscribe({
        next: response => {
          const message = this.translocoService.translate("appointment_cancelled_successfully", {}, "opd");
          this.utilityService.showSnackBarCloseLabel(message);
          this.matDialogRef.close(true);
        },
        error: err => this.utilityService.displayErrorSnackbar(err?.error?.data)
      });
  }


}
