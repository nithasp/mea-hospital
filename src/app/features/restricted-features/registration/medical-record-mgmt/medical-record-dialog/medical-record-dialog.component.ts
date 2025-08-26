import { Component, Inject, OnInit } from "@angular/core";
import { FormArray, FormControl } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MedicalRecordDocStatusEnum } from "@shared/enums/medical-record-doc-status.enum";
import { MedicalRecordStatusPayload } from "@shared/models/payload/medical-record.payload";
import { MedicalRecordViewModel } from "@shared/models/view/medical-record.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { MedicalRecordManagementWrapperService } from "@shared/services/local-services/wrapper/medical-record-management-wrapper.service";

@Component({
	selector: "app-medical-record-dialog",
	templateUrl: "./medical-record-dialog.component.html",
	styleUrls: ["./medical-record-dialog.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "registration" }]
})
export class MedicalRecordDialogComponent extends BaseComponent implements OnInit {
	causeDetailControlFormArray = new FormArray<FormControl<string | null>>([]);
	recordRequests: MedicalRecordViewModel[];
	isSubmitting = false;

	constructor(
		private matDialogRef: MatDialogRef<MedicalRecordDialogComponent>,
		private medicalRecordManagementWrapperService: MedicalRecordManagementWrapperService,
		private masterDataService: MasterDataService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			status: MedicalRecordDocStatusEnum;
			data: MedicalRecordViewModel;
		}
	) {
		super();
	}

	get isApprove() {
		return this.data.status === MedicalRecordDocStatusEnum.APPROVED;
	}

	get isReject() {
		return this.data.status === MedicalRecordDocStatusEnum.REJECTED;
	}

	get isReceive() {
		return this.data.status === MedicalRecordDocStatusEnum.RECEIVED;
	}

	ngOnInit() {
		this.setRequest();
	}

	updateStatus() {
		this.isSubmitting = true;
		// this.masterDataService
		// 	.getMasterTypes(MasterDataEnum.MEDICAL_RECORD_DOC_STATUS)
		// 	.pipe(
		// 		switchMap(response => {
		// 			const statusKey = response.items.find(item => item.label === this.data.status)?.idInt;
		// 			const note = this.causeDetailControlFormArray.at(0).value;
		// 			const requests = this.updatePayload(statusKey as number);
		// 			return this.medicalRecordManagementWrapperService.updateRequestStatus({ items: requests, deletedItems: [] });
		// 		}),
		// 		this.pickFirstOrUntil(),
		// 		finalize(() => (this.isSubmitting = false))
		// 	)
		// 	.subscribe({
		// 		next: response => {
		// 			this.utilityService.showSnackBarCloseLabel(
		// 				this.translocoService.translate("Updated successfully", {}, "registration")
		// 			);
		// 			this.matDialogRef.close(response);
		// 		},
		// 		error: err => this.utilityService.displayErrorSnackbar(err)
		// 	});
	}

	private setRequest() {
		if (this.data.data) {
			if (Array.isArray(this.data.data)) {
				this.recordRequests = this.data.data;
				this.data.data.forEach(item => {
					const control = new FormControl<string | null>(null);
					this.causeDetailControlFormArray.push(control);
				});
			} else {
				this.recordRequests = [this.data.data];
				const control = new FormControl<string | null>(null);
				this.causeDetailControlFormArray.push(control);
			}
		}
	}

	onPrintMedicalInfo() {
		const content = document.getElementById("requestInfo")?.outerHTML;

		const newWin = window.open("");
		if (newWin) {
			newWin.document.write("<title>Document</title>");
			newWin.document.write(content as string);
			setTimeout(function () {
				newWin.onafterprint = newWin.close;
				newWin.print();
			}, 500);
		}
	}

	updatePayload(statusKey: number): MedicalRecordStatusPayload[] {
		return Array.isArray(this.data.data)
			? this.data.data.map((item, index) => {
					return MedicalRecordStatusPayload.mapFromData(
						item.idUlid,
						statusKey as number,
						this.causeDetailControlFormArray.at(index).value
					);
			  })
			: [
					MedicalRecordStatusPayload.mapFromData(
						this.data.data.idUlid,
						statusKey as number,
						this.causeDetailControlFormArray.at(0).value
					)
			  ];
	}

	getCauseControl = (index: number) => {
		return this.causeDetailControlFormArray.at(index);
	};

	onCauseDetailChange(value: string, index: number) {
		this.recordRequests[index].causeDetailNote = value;
	}
}
