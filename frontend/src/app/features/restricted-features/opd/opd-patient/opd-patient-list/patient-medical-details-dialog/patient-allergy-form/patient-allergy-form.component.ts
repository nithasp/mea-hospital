import { Observable } from "rxjs";
import { finalize, switchMap } from "rxjs/operators";

import { ChangeDetectorRef, Component, Input, OnInit } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { AllergyTypeEnum } from "@shared/enums/allergy-type.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { SeverityEnum } from "@shared/enums/severityEnum";
import { getRadioButtonInfoFromMasterData } from "@shared/functions/form.functions";
import { getSeverityStatusColor } from "@shared/functions/mass-add-utility.function";
import { validatorFnType } from "@shared/models/computed-types/types";
import { PatientAllergyForm, PatientAllergyFormModel } from "@shared/models/forms/patient-allergy.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { PatientAllergyPayload } from "@shared/models/payload/patient-allergy.payload";
import { AllergyViewModel } from "@shared/models/view/patient-health-status.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { PatientHttpService } from "@shared/services/local-services/http/patient-http.service";
import { PatientHealthStatusWrapperService } from "@shared/services/local-services/wrapper/patient-health-status-wrapper.service";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { CorpPharmacyItemWrapperService } from "@shared/services/local-services/wrapper/corp-pharmacy-item-wrapper.service";
import { CorpPharmacyItemHttpService } from "@shared/services/local-services/http/corp-pharmacy-item-http.service";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { UploadDocumentEnum } from "@shared/enums/upload-file.enum";
import { CorpPharmacyCatalogWrapperService } from "@shared/services/local-services/wrapper/corp-pharmacy-catalog-wrapper.servic";
import { CorpPharmacyCatalogHttpService } from "@shared/services/local-services/http/corp-pharmacy-catalog-http.service";
import { DEFAULT_PAGE_SIZE, MODAL_WIDTH_SM } from "@shared/constants/utility";
import { PatientReviewWrapperService } from "@shared/services/local-services/wrapper/patient-review-wrapper.service";
import { PatientReviewHttpService } from "@shared/services/local-services/http/patient-review-http.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { createImageSrc } from "@shared/functions/utility.functions";
import { PatientAllergyDocumentPreviewComponent } from "./patient-allergy-document-preview/patient-allergy-document-preview.component";
import { MatDialog } from "@angular/material/dialog";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { getCurrentDateTime } from "@shared/functions/date.functions";
import { AppointmentWrapperService } from "@shared/services/local-services/wrapper/appointment-wrapper.service";
import { AppointmentHttpService } from "@shared/services/local-services/http/appointment-http.service";
import { VisitStatusEnum } from "@shared/enums/visit-status.enum";

@Component({
	selector: "app-patient-allergy-form",
	templateUrl: "./patient-allergy-form.component.html",
	styleUrls: ["./patient-allergy-form.component.scss"],
	providers: [
    PatientWrapperService,
    PatientHttpService,
    CorpPharmacyItemWrapperService,
    CorpPharmacyItemHttpService,
    CorpPharmacyCatalogWrapperService,
    CorpPharmacyCatalogHttpService,
    PatientReviewWrapperService,
    PatientReviewHttpService,
    AppointmentHttpService,
    AppointmentWrapperService,
    { provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class PatientAllergyFormComponent extends BaseComponent implements OnInit {
	@Input() showAddMoreOption = true;
	@Input() isEditMode = false;
	@Input() addedAllergy: AllergyViewModel[] | undefined = [];
	@Input() patientId: string;
	editIndex: number;
	patientAllergyForm: FormGroup<PatientAllergyForm>;
  NoAllergySelected: boolean = false;
	locallyAddedAllergy: PatientAllergyFormModel[] = [];
	editFormData: PatientAllergyFormModel;
	locallyDeletedAllergy: string[] = [];
	allergyType: Array<IRadio> = [];
	allergyLoading: boolean = false;
	isSetDefaultAllergy: boolean = true;
	uploadDocumentEnum = UploadDocumentEnum;
  pageConfigV1: ICommonFilters = {
		q: {
			filters: {},
			searches: {},
			pageSize: DEFAULT_PAGE_SIZE
		},
		page: 1
	};
  allergyStatusRadio: IRadio[] = [
		{
			label: "No known allergy",
			value: "NoKnownAllergy",
		},
		{
			label: "Under Watch",
			value: "UnderWatch"
		},
		{
			label: "Allergy Confirmed",
			value: "AllergyConfirmed",
			checked: true
		}
	];
  severityOptions: Array<any> = [];
  otherSeverityOptions: Array<any> = [];
  isAttachmentReset: boolean = false;
  selectedAllergyCategory: any = "Drug";
  attachmentSrc: any;
  public totalPages: number = 1;
	public currentPage: number = 1;
  noAttachment: boolean = true;
	public todayDate = getCurrentDateTime();

	public genericNameFilter: ICommonFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		search_in: "generic_name,generic_name_local",
		is_active: 1
	};

  public isFetchingVisit: boolean = false;
  private visitStatuses: IMasterData[] = [];
  masterDataEnum = MasterDataEnum;


	constructor(
    private changeDetectorRef: ChangeDetectorRef,
		private formBuilder: FormBuilder,
		private masterDataService: MasterDataService,
		private utilityService: UtilityService,
		private patientWrapperService: PatientWrapperService,
		private patientHealthStatusWrapperService: PatientHealthStatusWrapperService,
		private corpPharmacyCatalogService: CorpPharmacyCatalogWrapperService,
		private patientReviewWrapperService: PatientReviewWrapperService,
    private matDialog: MatDialog,
    private sharedWrapperService: SharedWrapperService,
		private translocoService: TranslocoService,
    private _appointmentWrapperService: AppointmentWrapperService,
	) {
		super();
	}

	// allergySeverityLevel = (pageConfig: ICommonFilters, search: string) => {
	// 	return this.autocompleteService.getMasterType(MasterDataEnum.ALLERGY_SEVERITY_LEVEL);
	// };

	ngOnInit(): void {
		this.initForm();
		this.getDrugType();
		this.getPatientAllergyData();
    this.getAllergySeverityList();
    this.getVisitStatuses();

    this.patientAllergyForm.controls["allergyStatus"].setValidators([Validators.required]);
    this.patientAllergyForm.controls.allergyStatus.setValue("AllergyConfirmed");
    this.patientAllergyForm.controls.allergyStatus.updateValueAndValidity();
	}

	initForm() {
		this.patientAllergyForm = this.formBuilder.group(new PatientAllergyForm());
		this.patientAllergyForm.controls["symptoms"].setValidators([Validators.required]);
/* 		this.patientAllergyForm.controls["startDate"].setValidators([Validators.required]);
		this.patientAllergyForm.controls["latestDate"].setValidators([Validators.required]); */
		this.patientAllergyForm.controls["naranjoScore"].setValidators([Validators.required]);
		this.patientAllergyForm.controls["orderSeverityId"].setValidators([Validators.required]);
	}

  fileAdded(data: any){
		this.patientAllergyForm.controls.attachFormData.setValue(Number(data.id));
  }

  public fileRemoved(imageId: string | any) {
		this.patientAllergyForm.controls.attachFormData.reset();
	}

  public genericNameApi = (filters: ICommonFiltersV2) => {
		return this.corpPharmacyCatalogService.getGenericNameForAutocomplete(filters);
	};

  getAllergySeverityList(){

    if(this.pageConfigV1.q.filters){
      this.pageConfigV1.q.filters.severity_module = "AllergyDrug"
    }
    this.patientReviewWrapperService.getAllergySeverity(this.pageConfigV1).pipe(
      this.pickFirstOrUntil(),
    )
    .subscribe({
      next: response => {
        if (!response) return;

        const statusForPriority: Map<string, string> = new Map(
          Object.entries({
            Mild: "primary",
            Moderate: "danger",
            Severe: "error",
            Fatal: "failed"
          })
        );
        let severityOptions = response.items ?? [];
        if(severityOptions.length) {

          this.otherSeverityOptions = severityOptions.map((severity: any) => {
            const label = severity.severity_type.toString();
            return { value: label, id: severity.id, data: severity };
          });

          this.severityOptions = severityOptions.map((severity: any) => {
            const label = severity.severity_type.toString();
            return { label: label, value: severity.id, status: statusForPriority.get(label) };
          });
        }
      },
      error: err => this.utilityService.displayErrorSnackbar(err)
    });
  }

	getPatientAllergyData() {
		if (!this.patientId) {
			return;
		}
		this.allergyLoading = true;
		this.patientHealthStatusWrapperService
			.getPatientAllergy(this.patientId)
			.pipe(
				this.pickFirstOrUntil(),
				switchMap(response => {
					if (response?.items?.length) {
						response.items.map(item => {
							this.locallyAddedAllergy.push(PatientAllergyFormModel.mapFromViewModel(item));
						});
					}
					return this.patientWrapperService.getPatient(this.patientId);
				}),
				finalize(() => {
					this.allergyLoading = false;
				})
			)
			.subscribe({
				next: response => {
					if (!response) return;
					if (response) {
						this.patientAllergyForm.controls.hasAllergy.setValue(!response.hasAllergy);
					}
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	getDrugType() {
		this.masterDataService
			.getMasterTypes(MasterDataEnum.ALLERGY_CATEGORY)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.allergyType = response.items.map(type => getRadioButtonInfoFromMasterData(type));
					this.setDefaultAllergyType();
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

  getVisitStatuses() {
    this.masterDataService
      .getMasterTypes(MasterDataEnum.VISIT_STATUS, "all", {}, false, [
        VisitStatusEnum.PENDING,
        VisitStatusEnum.CANCELLED,
        VisitStatusEnum.TRIAGE,
      ])
      .pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.visitStatuses = response.items ?? [];
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});

  }


	setDefaultAllergyType() {
		const defaultAllergyType = this.allergyType.find(i => i.label === AllergyTypeEnum.DRUG);
		this.patientAllergyForm.controls.allergyCategory.setValue(defaultAllergyType?.label as string);
		this.patientAllergyForm.controls.allergyCategoryId.setValue(defaultAllergyType?.value);
		this.isSetDefaultAllergy = true;
	}

	addNewForm(isEditMode?: boolean) {
		this.patientAllergyForm.markAllAsTouched();
		this.patientAllergyForm.updateValueAndValidity();
		if (this.patientAllergyForm.invalid) {
			return;
		}
		const formValue = this.patientAllergyForm.value as PatientAllergyFormModel;
		formValue.severityColor = getSeverityStatusColor(formValue.allergySeverityLevel as SeverityEnum);
		if (isEditMode) {
			this.locallyAddedAllergy.splice(this.editIndex, 1, formValue);
		} else {
			this.locallyAddedAllergy.push(formValue);
		}
    this.NoAllergySelected = false;
    let drugCategoryId = this.allergyType.find((item)=> item.label === "Drug")?.value;
    this.onChangeAllergyType(drugCategoryId);
		this.resetForm();
	}

  onChangeGenericName(data: any){
    if(data && data.data) this.patientAllergyForm.controls.masGenericName.setValue(data.data);
  }

	onSubmitHandler(): Observable<boolean> {
		const hasAllergy = !!this.locallyAddedAllergy.length;
		const payload = PatientAllergyPayload.mapFromFormModel(
			hasAllergy,
			this.locallyAddedAllergy,
			this.locallyDeletedAllergy
		);

		return this.patientHealthStatusWrapperService
			.addPatientAllergy(this.patientId, payload)
			.pipe(this.pickFirstOrUntil());
	}

	resetForm() {
		this.editIndex = -1;
		this.patientAllergyForm.reset();
		this.patientAllergyForm.controls.attachForm.reset();
		this.patientAllergyForm.controls.attachFormData.reset();
    this.isAttachmentReset = true;
    this.NoAllergySelected = false;
		this.setDefaultAllergyType();
	}

	deleteClickHandler(index: number) {
		if (!this.locallyAddedAllergy[index].idInt) {
      return;
    }

    const allergyId = Number(this.locallyAddedAllergy[index].idInt);
    this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: "400px",
				data: {
					description: this.translocoService.selectTranslate(
						"delete_allergy_confirmation_msg",
						{},
						"shared"
					),
					title: this.translocoService.selectTranslate("delete_allergy", {}, "shared"),
					deleteActionCallback: () => this.onRemoveAllergyIndividual(allergyId),
					successMsg: this.translocoService.translate("delete_allergy_success_msg", {}, "shared")
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
          this.locallyAddedAllergy = this.locallyAddedAllergy.filter(
            (allergy) => Number(allergy.idInt) !== allergyId
        );
          this.editIndex = -1;
          this.resetForm();
				}
			});
	}

  onRemoveAllergyIndividual = (allergyId: number) => {

    let payload = { deletedItems: [allergyId], hasAllergy: true};
    let allergyList = this.locallyAddedAllergy.filter(allergyData => Number(allergyData.idInt) != allergyId);
    payload["hasAllergy"] = allergyList && allergyList.length ? true : false;
		return this.patientHealthStatusWrapperService.removePatientAllergy(this.patientId, payload);
	};

  editClickHandler(data: { index: number | null; data: any }) {
    this.NoAllergySelected = false;
    this.noAttachment = true;
    this.editIndex = data.index as number;
    const formData = data.data as PatientAllergyFormModel;
    this.editFormData = formData;

    this.patientAllergyForm.patchValue(formData);
    this.patientAllergyForm.patchValue({
      is_reload: !this.patientAllergyForm.controls.is_reload.value
    });
    

    if(formData.allergyStatus === "NoKnownAllergy"){
      this.onChangeAllergyStatus(formData.allergyStatus);
    }

    if(formData?.allergyCategoryId) this.onEditAllergyRecord(formData.allergyCategoryId);

    if(formData.attachFormData){
      this.noAttachment = false;
      this.downloadDocument(formData.masBucket)
    }
	}

  public downloadDocument(data: any) {
		this.corpPharmacyCatalogService
			.getDocuments("application/pdf", `bucket/${data.id}`, data.file_name)
			.subscribe({
				next: res => {
          createImageSrc(res).then(src => {
            this.attachmentSrc = src;
          });
				}
			});
	}

  public openPreviewDocument() {
		const dialogRef = this.matDialog.open(PatientAllergyDocumentPreviewComponent, {
			width: MODAL_WIDTH_SM,
			hasBackdrop: true,
			data: {
				fileSource: this.attachmentSrc
			}
		});

		dialogRef.afterClosed().subscribe();
	}

	public onRemoveDocument() {
    let documentId: any = this.editFormData?.attachFormData;
		this.sharedWrapperService.deleteDocument(documentId).subscribe({
			next: () => {
				this.patientAllergyForm.controls.attachFormData.setValue(null);
				this.editFormData.masBucket = null;
        this.noAttachment = true;

        delete this.locallyAddedAllergy[this.editIndex].attachFormData;
			},
			error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
		});
  }

	validatorConfig: validatorFnType<FormGroup<PatientAllergyForm>> = () => ({
		group: this.patientAllergyForm,
		fields: ["allergyCategoryId", "naranjoScore", "symptoms"]
	});

  onCertificateFormOpen(){
    if (!this.patientId) return;
    this.unsubscribeSubscriptionList();

    const pageConfig: ICommonFilters = {
      q: {
        filters: {
          visitStatuses: this.visitStatuses?.map(_s => _s.idInt) ?? []
        },
        searches: {},
        pageSize: 1
      },
      page: 1,
      sortField: "startDatetime",
      sortType: "desc"
    };

    this.isFetchingVisit = true;

    this.subscriptionList = this._appointmentWrapperService
      .getPatientVisit(this.patientId, pageConfig)
      .pipe(
        this.pickFirstOrUntil(),
        finalize(() => {
          this.isFetchingVisit = false;
        })
      )
      .subscribe({
        next: response => {
          const visitDetails = response[0];

          if(!visitDetails){
            this.utilityService.showSnackBar({
              message: "No visit available",
              status: "info",
              icon: "warning-circle"
            });
            return;
          };

          const certificateFormsLink = visitDetails?.visitOriginValue === 'OPD' ? 
            `/nurse-opd/patient-list/${visitDetails.patientIdUlid}/certificate-forms?visitId=${visitDetails.visitIdUlid}` : 
            `/ipd-nurse/patient-list/${visitDetails.patientIdUlid}/${visitDetails.admissionNo}/certificate-forms?visitId=${visitDetails.visitIdUlid}`;

          window.open(certificateFormsLink, "_blank");
        },
        error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
      });
  }

  onNoAllergyChecked(type: boolean){
    if(type) {
      this.patientAllergyForm.controls.allergyStatus.setValue("NoKnownAllergy");
    } else{
      this.patientAllergyForm.controls.allergyStatus.reset();
    }
  }

  onEditAllergyRecord(allergyId: number) {
		const allergyName = this.allergyType.find(item => item.value === allergyId);
		this.allergyType.find(item => item.label !== AllergyTypeEnum.DRUG && item.value === allergyId)
			? (this.isSetDefaultAllergy = false)
			: (this.isSetDefaultAllergy = true);

    if(allergyName?.label != "Drug"){

			this.patientAllergyForm.controls["symptoms"].setValidators([Validators.required]);
      this.patientAllergyForm.controls["symptoms"].enable();
      this.patientAllergyForm.controls["note"].enable();
      this.patientAllergyForm.controls["orderSeverityId"].enable();
      this.patientAllergyForm.controls["startDate"].setErrors(null);
      this.patientAllergyForm.controls["latestDate"].setErrors(null);
    } else{
			this.patientAllergyForm.controls["title"].setErrors(null);
    }

    this.patientAllergyForm.controls.allergyCategory.setValue(allergyName?.label as string);
		this.patientAllergyForm.controls.allergyCategoryId.setValue(allergyName?.value);
    this.selectedAllergyCategory = allergyName?.label;
    this.patientAllergyForm.updateValueAndValidity();
		this.changeDetectorRef.detectChanges();
	}

	onChangeAllergyType(allergyId: number) {
		const allergyName = this.allergyType.find(item => item.value === allergyId);
		this.allergyType.find(item => item.label !== AllergyTypeEnum.DRUG && item.value === allergyId)
			? (this.isSetDefaultAllergy = false)
			: (this.isSetDefaultAllergy = true);

    this.patientAllergyForm.reset();
    this.NoAllergySelected = false;
    this.patientAllergyForm.controls.allergyStatus.setValue("AllergyConfirmed");
    if(allergyName?.label != "Drug"){

			this.patientAllergyForm.controls["symptoms"].setValidators([Validators.required]);
			this.patientAllergyForm.controls["genericId"].setErrors(null);
			this.patientAllergyForm.controls["naranjoScore"].setErrors(null);
      this.patientAllergyForm.controls["orderSeverityId"].enable();
			this.patientAllergyForm.controls["orderSeverityId"].setValidators([]);
      this.patientAllergyForm.controls["symptoms"].enable();
      this.patientAllergyForm.controls["note"].enable();
			this.patientAllergyForm.controls["startDate"].setErrors(null);
			this.patientAllergyForm.controls["latestDate"].setErrors(null);
    } else{
			this.patientAllergyForm.controls["title"].setErrors(null);
			this.patientAllergyForm.controls["orderSeverityId"].setValidators([Validators.required]);
    }

    this.patientAllergyForm.controls.allergyCategory.setValue(allergyName?.label as string);
		this.patientAllergyForm.controls.allergyCategoryId.setValue(allergyName?.value);

    this.selectedAllergyCategory = allergyName?.label;
    this.patientAllergyForm.updateValueAndValidity();
		this.changeDetectorRef.detectChanges();
	}

  onChangeAllergyStatus(allergyStatus: string){

    if(allergyStatus === "NoKnownAllergy"){
      this.patientAllergyForm.patchValue({
        "genericId": null,
        "symptoms": "",
        "naranjoScore": null,
        "startDate": "",
        "latestDate": "",
        "attachForm": ""
      });
      this.NoAllergySelected = true;
			this.patientAllergyForm.controls["genericId"].setErrors(null);
			this.patientAllergyForm.controls["symptoms"].setErrors(null);
			this.patientAllergyForm.controls["naranjoScore"].setErrors(null);
			this.patientAllergyForm.controls["startDate"].setErrors(null);
			this.patientAllergyForm.controls["latestDate"].setErrors(null);
			this.patientAllergyForm.controls["orderSeverityId"].setErrors(null);
		  this.patientAllergyForm.updateValueAndValidity();
		  this.changeDetectorRef.detectChanges();

    } else{
      this.NoAllergySelected = false;
      this.patientAllergyForm.controls["naranjoScore"].setValidators([Validators.required]);
      this.patientAllergyForm.controls["symptoms"].setValidators([Validators.required]);
      this.patientAllergyForm.controls["genericId"].setValidators([Validators.required]);
/*    this.patientAllergyForm.controls["startDate"].setValidators([Validators.required]);
      this.patientAllergyForm.controls["latestDate"].setValidators([Validators.required]); */
		  this.patientAllergyForm.updateValueAndValidity();
		  this.changeDetectorRef.detectChanges();
    }
  }

	onAllergySeverityLevelChange(data: AutoCompleteOption<IMasterData>) {

    let severityName;
    if(data && !data.value){
      data = this.severityOptions.find(severity => severity.value == data);
      severityName = data.label;
    }else{
      severityName = (data as AutoCompleteOption<IMasterData>)?.value;
    }

		this.patientAllergyForm.controls.allergySeverityLevel.setValue(
			severityName as string
		);
	}

  handleChanges(data:any) {
   this.patientAllergyForm.controls.actualNaranJoScore.setValue(data?.value)
    }
}
