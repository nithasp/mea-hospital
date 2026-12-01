import { AfterViewInit, ChangeDetectorRef, Component, EventEmitter, Input, Output, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { CertificateFormComponent } from "@shared/components/feature/staff-management/qualifications/certificate-block/certificate-form/certificate-form.component";
import { CertificateFormModalComponent } from "@shared/components/feature/staff-management/qualifications/certificate-block/certificate-form-modal/certificate-form-modal.component";
import { MODAL_WIDTH } from "@shared/constants/utility";
import { CertificateFormModel } from "@shared/models/forms/certificate.form";
import { StaffQualificationPayload } from "@shared/models/payload/staff.payload";
import { CertificateViewModel } from "@shared/models/view/certificate.view";
import { StaffQualificationViewModel } from "@shared/models/view/staff.view";
import { ConcurrencyService } from "@shared/services/global-services/base/concurrency.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";

@Component({
	selector: "app-certificate-block",
	templateUrl: "./certificate-block.component.html",
	styleUrls: ["./certificate-block.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class CertificateBlockComponent extends BaseComponent implements AfterViewInit {
	@ViewChild(CertificateFormComponent)
	certificateFormComponent: CertificateFormComponent;

	@Input() isEditMode = false;
	@Input() organizationId: string;
	@Input() staffId: string | null;
	@Input() staffQualificationId?: string;
	@Input() savedCertificates: CertificateViewModel[] = [];

	@Output() dataUpdated = new EventEmitter<StaffQualificationViewModel>();

	constructor(
		private matDialog: MatDialog,
		private staffWrapperService: StaffWrapperService,
		private concurrencyService: ConcurrencyService,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private cdRef: ChangeDetectorRef
	) {
		super();
	}

	ngAfterViewInit() {
		this.setDefaultCertificates();
	}

	editClickHandler(data: { index: number | null; certificate: CertificateViewModel | CertificateFormModel | null }) {
		this.openCertificateModal(false, data.index, data.certificate as CertificateViewModel);
	}

	openCertificateModal(
		showAddMoreOption: boolean,
		index: number | null = null,
		certificate: CertificateViewModel | null = null
	) {
		this.matDialog
			.open(CertificateFormModalComponent, {
				autoFocus: false,
				data: {
					isEditMode: this.isEditMode,
					showAddMoreOption,
					organizationId: this.organizationId,
					staffId: this.staffId,
					selectedCertificate: certificate,
					staffQualificationId: this.staffQualificationId
				},
				width: MODAL_WIDTH
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (data: StaffQualificationViewModel) => {
					if (data) {
						this.dataUpdated.emit(data);
					}
				}
			});
	}

	deleteClickHandler(index: number) {
		const id = this.savedCertificates[index].idUlid;
		const payload = new StaffQualificationPayload();
		payload.mapCertificates([], [id]);
		this.staffWrapperService
			.addStaffQualificationDetails(this.organizationId, this.staffId as string, payload)
			.subscribe({
				next: response => {
					const message = this.translocoService.translate("Certificate deleted successfully", {}, "shared");
					this.utilityService.showSnackBarCloseLabel(message);
					this.dataUpdated.emit(response);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	private setDefaultCertificates() {
		if (!this.isEditMode && Array.isArray(this.savedCertificates) && this.certificateFormComponent) {
			this.certificateFormComponent.locallyAddedCertificates.push(
				...this.savedCertificates.map(item => CertificateFormModel.mapFromViewModel(item))
			);
			this.cdRef.detectChanges();
		}
	}
}
