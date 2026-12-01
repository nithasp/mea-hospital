import { Component, Inject } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MODAL_WIDTH_SM, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { NonFormularyDrugForm, NonFormularyDrugFormModel } from "@shared/models/forms/non-formulary.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { forkJoin } from "rxjs";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { FormBuilder, FormGroup } from "@angular/forms";
import { NonFormularyPayload } from "@shared/models/payload/non-formulary.payload";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { PrintModalComponent } from "@shared/components/feature/print-modal/print-modal.component";
import { NonFormularyViewModel } from "@shared/models/view/non-formulary.view"
import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";

@Component({
	selector: "app-non-formulary-drug-form",
	templateUrl: "./non-formulary-drug-form.component.html",
	styleUrl: "./non-formulary-drug-form.component.scss"
})
export class NonFormularyDrugFormComponent extends BaseComponent {
	public columns: any[] = [];
	public medicationdata: any[] = [];
	public languageOptions: Array<AutoCompleteOption<any>> = [];
	public certificateOptions: Array<AutoCompleteOption<any>> = [];
	public nonFormularyDrugForm: FormGroup<NonFormularyDrugForm>;
	public nonFormularyDrugFormData: NonFormularyViewModel;
	public reasonOptions: Array<AutoCompleteOption<any>> = [];
	public isEnumDataLoading: boolean;
	public medicalReasonOptions: any;
	public nonFormularyCertificateOptions: any;
	public certificateId: any;
	public medicalDirectorSignature: any
	public pageConfig: ICommonFilters = {
		q: {
			filters: {
				status: true
			}
		}
	}
	public isLoading: boolean = true;
	public DATETIME_DISPLAY_FORMAT = DATETIME_DISPLAY_FORMAT;

	constructor(
		@Inject(MAT_DIALOG_DATA) public data: any,
		private translocoService: TranslocoService,
		private sharedWrapperService: SharedWrapperService,
		private opdWrapperService: OpdWrapperService,
		private utilityService: UtilityService,
		private fb: FormBuilder,
		private matDialog: MatDialog,
		private matDialogRef: MatDialogRef<NonFormularyDrugFormComponent>
	) {
		super();
	}

	ngOnInit() {
		this.getEnumData();
		this.getFormulary();
		this.nonFormularyDrugForm = this.fb.group(new NonFormularyDrugForm())
		this.medicationdata.push(this.data.rowData)
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableColumns();
		}, TABLE_LOAD_DELAY);
	}

	private setTableColumns() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("medication_name", {}, "opd"),
				valueFieldPath: ["medication_item_name"],
				fieldId: "medication_name",
				width: "50%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("qty", {}, "opd"),
				valueFieldPath: ["total_quantity"],
				fieldId: "qty",
				width: "15%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("price", {}, "opd"),
				valueFieldPath: ["price"],
				fieldId: "price",
				width: "15%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("reason_for_using_medicine", {}, "opd"),
				valueFieldPath: ["order_reason"],
				fieldId: "reason_for_using_medicine",
				width: "20%"
			}
		];
	}

	private getEnumData() {
		this.isEnumDataLoading = true;

		forkJoin([
			this.sharedWrapperService.getEnumType({
				page_no: 1,
				page_size: 30,
				is_active: 1,
				enum_type: EnumTypesApiEnum.MEDICAL_REASON
			}),

			this.sharedWrapperService.getEnumType({
				page_no: 1,
				page_size: 30,
				is_active: 1,
				enum_type: EnumTypesApiEnum.NON_FORMULARY_CERTIFICATE
			}),

			this.sharedWrapperService.getEnumType({
				page_no: 1,
				page_size: 30,
				is_active: 1,
				enum_type: EnumTypesApiEnum.LANGUAGE_TEMPLATE
			})
		])
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: ([medicalReasonResp, nonFormularyCertificateResp, languageTemplateResp]) => {
					this.medicalReasonOptions = medicalReasonResp ?? [];
					this.certificateOptions = nonFormularyCertificateResp ?? [];
					this.languageOptions = languageTemplateResp ?? [];

					this.setDefaultValue(this.data.currentPatientVisit);
				},
				complete: () => this.isEnumDataLoading = false
			});
	}


	public handleSave() {
		this.isLoading = true;
		const payload = NonFormularyPayload.mapFromFormModel(this.nonFormularyDrugForm.getRawValue());
		if (!this.nonFormularyDrugForm.controls.id.value) {
			this.opdWrapperService
				.createNonFormulary(payload)
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: (response) => {
						this.isLoading = false;
						const message = "Non-formulary drug saved successfully";
						this.utilityService.showSnackBarCloseLabel(message, "success");
						this.matDialogRef.close(response.data.id);
					},
					error: (error) => {
						this.isLoading = false;
						this.utilityService.showSnackBarCloseLabel(error.data, "error");
						console.error('Error saving non-formulary drug:', error);
					}
				});
		} else {
			this.opdWrapperService
				.updateNonFormulary(payload)
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: (response) => {
						this.isLoading = false;
						const message = "Non-formulary drug updated successfully";
						this.utilityService.showSnackBarCloseLabel(message, "success");
					},
					error: (error) => {
						this.isLoading = false;
						this.utilityService.showSnackBarCloseLabel(error.data, "error");
						console.error('Error updating non-formulary drug:', error);
					}
				});
		}
	}

	setDefaultValue(data: VisitViewModel) {
		this.nonFormularyDrugForm.patchValue({
			patient_uuid: data.patientIdUlid,
			hospital_uuid: data.institutionId,
			admission_number: data.admissionNo,
			view_language: this.languageOptions[0].id,
			certificate_name: this.certificateOptions[0].id,
			attending_physician_name: data.doctor.idUlid,
			medical_license_no: data.doctor.licenseNo
		});
	}

	public doctorListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };
		pageConfig.q.selectedIdOnTop = Array.isArray(pageConfig.q.selectedIdOnTop) ? pageConfig.q.selectedIdOnTop : [pageConfig.q.selectedIdOnTop];

		return this.opdWrapperService.getAllDoctorListForAutocomplete(this.data.currentPatientVisit.organizationIdUlid, pageConfig);
	};

	public getFormulary() {
		this.isLoading = true;
		if (!this.data.rowData.non_formulary_item_id) {
			this.isLoading = false;
			return;
		}
		this.opdWrapperService
			.getFormularyItem((this.data.rowData.non_formulary_item_id))
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response) => {
					this.isLoading = false;
					this.nonFormularyDrugFormData = response;
					const mappedFormData = NonFormularyDrugFormModel.mapFromViewModel(response);
					this.nonFormularyDrugForm.patchValue(mappedFormData);
					this.medicalDirectorSignature = response.medicalDirectorSignature;
				},
				error: (error) => {
					this.isLoading = false;
					const errorMessage = error?.data || 'An error occurred while fetching the formulary.';
					this.utilityService.showSnackBarCloseLabel(errorMessage, 'error');
				}
			});
	}

	public openPrintModal() {
		const dialogRef = this.matDialog.open(PrintModalComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM,
			data: {
				showPrintLang: true,
				fetchApi: this.printReport,
				filters: {
					id: this.data.rowData.non_formulary_item_id
				}
			}
		});
	}

	public printReport = (filters: { th_lang?: boolean; lang?: string, selected_id: any }) => {
		delete filters.lang;
		delete filters.selected_id
		return this.opdWrapperService.printNonFormularyReport(filters);
	};

	setSelectedDate(data: any) {
		this.nonFormularyDrugForm.controls.certificate_date.setValue(data.toDate())
	}
}
