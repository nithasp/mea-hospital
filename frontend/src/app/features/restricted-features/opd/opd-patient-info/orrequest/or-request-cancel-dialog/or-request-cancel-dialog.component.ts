import { Component, Inject, OnInit } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { BaseComponent } from '@shared/components/base/base.component';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { AppointmentWrapperService } from '@shared/services/local-services/wrapper/appointment-wrapper.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-or-request-cancel-dialog',
  templateUrl: './or-request-cancel-dialog.component.html',
  styleUrls: ['./or-request-cancel-dialog.component.scss']
})
export class OrRequestCancelComponent extends BaseComponent implements OnInit{
  isDeleting: boolean;
	reasonControl = new FormControl("", Validators.required);

  constructor(
		private matDialogRef: MatDialogRef<OrRequestCancelComponent>,
		private utilityService: UtilityService,
		private appointmentWrapperService: AppointmentWrapperService,
		private router: Router,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			description: Observable<string> | null;
			title: Observable<string> | null;
			icon: string;
			patientId: string;
			successMsg: string;
			appointmentTypes: number[];
			appointmentStatuses: number[];
			organizationId: string;
		}
	) {
		super();
	}

  ngOnInit() {
	}

  onDeleteClicked(result: boolean) {
		if (result) {
			this.matDialogRef.close(this.reasonControl.value);
		}
	}


}
