import { finalize, merge, Subject, switchMap } from "rxjs";
import { cloneDeep } from "lodash";

import { AfterViewInit, ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormArray, FormBuilder, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PrintModalComponent } from "@shared/components/feature/print-modal/print-modal.component";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH, MODAL_WIDTH_SM } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { ScrollTypeEnum } from "@shared/enums/scroll-type.enum";
import { ORRequestForm, ORRequestFormModel } from "@shared/models/forms/or-request.form";
import { ICommonORFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IEnumData } from "@shared/models/interfaces/http/IEnumData";
import { ORRequestPayload } from "@shared/models/payload/or-request.payload";
import { ORRequestViewModel } from "@shared/models/view/or-request.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { OrRequestWrapperService } from "@shared/services/local-services/wrapper/or-request-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { ITab } from "@ui/tabs/tab/tab.interfaces";

import { OrRequestVisitFormComponent } from "./or-request-visit-form/or-request-visit-form.component";
import { formatDateTime, formatLocalDateTime, getDateObject, parseDate, parseDateTime } from "@shared/functions";

@Component({
	selector: "app-orrequest",
	templateUrl: "./orrequest.component.html",
	styleUrls: ["./orrequest.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class ORRequestComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("tabTemplate") tabTemplate: TemplateRef<any>;
	@ViewChild("orRequestSingleFormTemplate") orRequestSingleFormTemplate: OrRequestVisitFormComponent;

	public orReviewListAPIListener$: Subject<{ callAPI: boolean }> = new Subject<{ callAPI: boolean }>();
	public isLoading: boolean = false;
	public tabs: ITab[] = [];
	public updatedInfo: any[] = [];
	public selectedTabIndex = 0;
	public orRequestForm: FormGroup;
	public orRequestSingleForm: FormGroup<ORRequestForm>;
	public requestTypeData = [
		{
			value: 0,
			label$: this.translocoService.selectTranslate("same_visit", {}, "opd"),
			checked: true
		},
		{
			value: 1,
			label$: this.translocoService.selectTranslate("appointment", {}, "opd"),
			checked: false
		}
	];
	organizationId: string;
	public pageConfig: any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		sort_as: "desc",
		sort_on: "updated_at"
	};
	public visitId: string;
	// public ORRequestItemList: ORRequestViewModel[] = [];
	public ORRequestItemList: any[] = [];
	public scrollEnum = ScrollTypeEnum;
	public orRequestViewModel: ORRequestViewModel[] = [];
	public currentPatientVisit: VisitViewModel | any;
	public isListLoading: boolean = false;
	public isEdit: boolean = false;
	private formService;
	private RE_OPERATION = "Re-Operation";
	private MINOR = "Minor";
	private GA = "GA";
	public categoryFilter: ICommonORFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1,
		module: "patient_order_or",
		type: "request"
	};
	public isFormArrayUpdated: boolean = false;

	public subCategoryFilter: ICommonORFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1
	};

	public isShowORFrom: boolean = true;
	DiagnosisData: any;
	get orRequestArray(): FormArray {
		return this.orRequestForm.get("or_requests") as FormArray;
	}
	public currentRoute: string;
	private isOpd: boolean = true;
	public isViewOnly: boolean = false;
	public languageOptions: Array<AutoCompleteOption<IEnumData>> = [];

	constructor(
		public fb: FormBuilder,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private opdWrapperService: OpdWrapperService,
		private orRequestWrapperService: OrRequestWrapperService,
		private companyWrapperService: CompanyWrapperService,
		private opdRequestStateService: OPDRequestStateService,
		private activatedRoute: ActivatedRoute,
		private matDialog: MatDialog,
		private cdr: ChangeDetectorRef,
		private ipdRequestStateService: IPDRequestStateService,
		private router: Router,
		private sharedWrapperService: SharedWrapperService
	) {
		super();
		this.formService = new FormService(this.translocoService, this.utilityService);
	}

	ngOnInit(): void {
		this.isViewOnly = this.activatedRoute.snapshot.data["isViewOnly"];
		this.isShowORFrom = false;
		this.currentRoute = this.router.routerState.snapshot.url;
		if (this.currentRoute.includes("doctor-opd") || this.currentRoute.includes("nurse-opd")) {
			this.isOpd = true;
			this.opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
				if (res) {
					this.currentPatientVisit = res;
					this.initiatePage();
				}
        if (res?.isBillPaid) this.isViewOnly = true;
			});
		} else if (this.currentRoute.includes("ipd-nurse") || this.currentRoute.includes("ipd-doctor")) {
			this.isOpd = false;
			this.ipdRequestStateService._currentIPDVisit$.pipe(this.pickUntil()).subscribe(res => {
				if (res) {
					this.currentPatientVisit = res;
					this.initiatePage();
				}
			});
		}

		if (this.currentRoute.includes("patient-review")) {
			merge(this.opdRequestStateService._currentOPDVisit$, this.ipdRequestStateService._currentIPDVisit$)
				.pipe(this.pickUntil())
				.subscribe(res => {
					if (res) {
						this.currentPatientVisit = res;
						this.initiatePage();
					}
				});
		}

		this.ipdRequestStateService._ipdConfig$.pipe(this.pickUntil()).subscribe(res => {
			if (res?.isSaveAllTriggered) this.onSaveAll();
		});

		this.getEnumData();
	}

	initiatePage() {
		this.visitId = this.activatedRoute.snapshot.queryParams["visitId"];
		this.getCurrentCompany();

		this.loadORRequestItemList();
		this.orRequestSingleForm = this.fb.group<ORRequestForm>(new ORRequestForm());
		this.orRequestForm = this.fb.group({ or_requests: this.fb.array<FormGroup<ORRequestForm>>([]) });
		this.isFormArrayUpdated = false;
		this.formService.setInitialFormValue(this.formArrayValues);
		this.isShowORFrom = true;
	}

	ngAfterViewInit(): void {
		this.tabs.push(
			{
				label$: this.translocoService.selectTranslate("or_request", {}, "opd"),
				contentTemplate: this.tabTemplate
			},
			{
				label$: this.translocoService.selectTranslate("or_review", {}, "opd"),
				contentTemplate: this.tabTemplate
			}
		);
	}

	public tabChanged(event: number | string) {
		this.selectedTabIndex = +event;
		if (this.selectedTabIndex === 0) this.loadORRequestItemList();
	}

	get formArrayValues() {
		return this.orRequestArray.getRawValue();
	}

	get formValues() {
		return this.orRequestSingleForm.getRawValue();
	}

	public hasChanges() {
		return this.isViewOnly ? true : !this.isFormArrayUpdated && this.orRequestSingleFormTemplate?.hasChanges();
	}

	public saveChanges() {
		this.orRequestSingleForm.markAllAsTouched();
		if (this.orRequestSingleForm.invalid || this.orRequestForm.invalid) {
			this.isLoading = false;
			return;
		}

		// if (this.orRequestSingleForm.touched) {
		// 	this.addFormMoreValues();
		// }

		// const newFormData = this.orRequestArray.controls.filter(row => !row.getRawValue()?.id);
		// if (newFormData.length) {
		// 	this.onSaveAll();
		// }
		if (this.orRequestSingleForm.value.id) {
			this.onUpdateRequest(this.orRequestSingleForm.value.id);
		} else if (this.orRequestSingleForm.touched) {
			this.addFormMoreValues();
		}

		const newFormData = this.orRequestArray.controls.filter(row => !row.getRawValue()?.id);
		if (newFormData.length) {
			this.onSaveAll();
		}
	}

	private getCurrentCompany() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickUntil())
			.subscribe({
				next: data => {
					if (!data.idUlid) return;
					this.organizationId = data?.idUlid;
				}
			});
	}

	loadORRequestItemList() {
		this.isListLoading = true;
		if (this.isOpd) {
			this.pageConfig.visit_uuid = this.visitId;
		} else if (this.ipdRequestStateService.currentIPDAdmission?.an) {
			this.pageConfig.admission_no = this.ipdRequestStateService.currentIPDAdmission.an;
		}
		this.orRequestWrapperService
			.getAllORRequestList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isListLoading = false))
			)
			.subscribe({
				next: response => {
					this.ORRequestItemList = response?.content ?? [];
					if (this.orRequestArray) this.orRequestArray.clear();
					this.ORRequestItemList.map((listData: any) => {
						this.updatedInfo.push({
							requestByName: listData.updated_by_name,
							requestByDate: listData.updated_at
						});
						const newFormGroup = this.fb.group(new ORRequestForm());
						// const viewData = ORRequestViewModel.mapFromHttpModel(listData);
						const mappedData: any = ORRequestFormModel.mapFromViewModel(listData);
						newFormGroup.patchValue(mappedData);
						if (!this.orRequestArray || !this.orRequestArray.length) {
							this.orRequestForm = this.fb.group({ or_requests: this.fb.array<FormGroup<ORRequestForm>>([]) });
						}
						newFormGroup.patchValue({
							updated_at: listData.updated_at,
							updated_by: listData.updated_by_name
						});
						this.orRequestArray.push(newFormGroup);

						this.formService.setInitialFormValue(this.formValues);
					});
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data),
				complete: () => (this.isListLoading = false)
			});
	}

	getCategory() {
		this.orRequestWrapperService
			.getSurgeryCategories(this.categoryFilter)
			.pipe(
				switchMap((response: any) => {
					const categoryDefaultData = response.content.find((item: any) => item.value === this.RE_OPERATION);
					this.orRequestSingleForm.controls.surgery_category.setValue(categoryDefaultData.id);
					this.subCategoryFilter.parent_id = categoryDefaultData.id;

					return this.orRequestWrapperService.getSurgerySubCategories(this.subCategoryFilter);
				})
			)
			.subscribe({
				next: (response: any) => {
					const subCategoryDefaultData = response.content.find((item: any) => item.value === this.MINOR);
					this.orRequestSingleForm.controls.surgery_subcategory.setValue(subCategoryDefaultData.id);
				},
				error: (error: any) => {
					console.error("Error:", error);
				}
			});
	}

	public addFormMoreValues() {
		this.isShowORFrom = false;
		this.cdr.detectChanges();
		const formGroupValue = cloneDeep(this.orRequestSingleForm as FormGroup<ORRequestForm | null>);
		this.orRequestArray.push(formGroupValue);
		this.isFormArrayUpdated = true;
		this.orRequestSingleForm.reset();
		this.getCategory();
		this.isShowORFrom = true;
		this.cdr.detectChanges();
		this.utilityService.scrollToElement("#or-forms-container");
	}

	public editClicked(editableFormValue: any, itemIndex: number) {
		if (!editableFormValue?.id) {
			this.orRequestArray.removeAt(itemIndex);
		}

		let anesType;

		if (editableFormValue.id) {
			anesType =
				editableFormValue.anes_type_list && editableFormValue.anes_type_list.length
					? editableFormValue.anes_type_list.map((anes: any) => anes.anes_type.id)
					: null;
		} else {
			anesType =
				editableFormValue.anes_type_list && editableFormValue.anes_type_list.length
					? editableFormValue.anes_type_list.map((anes: any) => anes.anes_type.anes_type)
					: null;
		}

		this.orRequestSingleForm.patchValue({
			...editableFormValue,
			id: editableFormValue.id,
			anes_type: anesType,
			anesthetists:
				editableFormValue.anesthetist_list && editableFormValue.anesthetist_list.length
					? editableFormValue.anesthetist_list.map((anesthetist: any) => anesthetist.anesthetist_uuid)
					: null,
			co_surgeons:
				editableFormValue.co_surgeon_list && editableFormValue.co_surgeon_list.length
					? editableFormValue.co_surgeon_list.map((coSurgeon: any) => coSurgeon.co_surgeon_uuid)
					: null,
			principal_diagnosis: editableFormValue.principal_diagnosis,
			pre_admission_diagnosis: editableFormValue.pre_admission_diagnosis,
			other_diagnosis: editableFormValue.other_diagnosis,
			request_status: editableFormValue.request_status,
			payment_type: editableFormValue.patient_type
		});
	}

	public onUpdateRequest(requestId: any) {
		//  TODO fixe the type here
		let formData = ORRequestPayload.mapFromFormModel(this.orRequestSingleForm.value as unknown as ORRequestFormModel);
		if (this.orRequestSingleForm.invalid) {
			return;
		}

		let finalAnesType: any[] =
			formData.anes_type && formData.anes_type.length
				? formData.anes_type.map(id => {
						return { anes_type: id };
				  })
				: [];
		formData["anes_type"] = finalAnesType;
		formData["co_surgeons"] = formData.co_surgeon_list || [];
		formData["anesthetists"] = formData.anesthetist_list || [];

		this.orRequestWrapperService
			.updateORRequestSameVisit(requestId, formData)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.isShowORFrom = false;
					this.cdr.detectChanges();
					const message = this.translocoService.translate("OR request updated successfully", {}, "opd");
					this.loadORRequestItemList();
					this.orRequestSingleForm.reset();
					this.isFormArrayUpdated = true;
					//@ts-ignore
					this.orRequestForm = this.fb.group<ORRequestForm>(new ORRequestForm());
					this.utilityService.showSnackBarCloseLabel(message);
					this.isShowORFrom = true;
					this.cdr.detectChanges();
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	public deleteClicked(index: number) {
		let ID: any;
		this.orRequestArray.value.find((ele: any, idx: number) => {
			if (index === idx) ID = ele.id;
		});

		this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					icon: "warning-circle",
					status: "danger",
					description: this.translocoService.selectTranslate("once_deleted_data_cannot_recovered", {}, "shared"),
					title: this.translocoService.selectTranslate("delete_entry", {}, "shared"),
					isNoCallBack: ID ? false : true,
					deleteActionCallback: () => this.deleteORRequest(ID, index)
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
					if (response) {
						this.orRequestArray.removeAt(index);
						this.updatedInfo.splice(index, 1);
					}
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
	onSaveAll() {
		this.isLoading = true;

		if (!this.orRequestArray.length) {
			if (this.orRequestSingleForm.invalid) {
				this.orRequestSingleForm.markAllAsTouched();
				this.isLoading = false;
				return;
			}
			this.orRequestArray.push(this.orRequestSingleForm as FormGroup<ORRequestForm | null>);
		}
		if (this.orRequestForm.invalid) {
			this.isLoading = false;
			return;
		}

		let payload: any = {};

		const newFormData = this.orRequestArray.controls.filter(row => !row.getRawValue()?.id);

		if (newFormData.length === 0) {
			const message = this.translocoService.translate("No new data available to save", {}, "opd");
			this.utilityService.showSnackBarCloseLabel(message);
			this.isLoading = false;
			return;
		}

		let formData = newFormData.map(row => {
			const mappedData = ORRequestPayload.mapFromFormModel(row.getRawValue());
			mappedData["co_surgeons"] = mappedData.co_surgeon_list || [];
			mappedData["anesthetists"] = mappedData.anesthetist_list || [];
			mappedData["anes_type"] = mappedData.anes_type_list || [];
			if (mappedData.anes_type.length > 0) {
				mappedData.anes_type = mappedData.anes_type.map((item: any) => {
					if (typeof item.anes_type === "object") {
						return item.anes_type;
					} else {
						return item;
					}
				});
			}
			return mappedData;
		});

		payload = {
			or_requests: formData
		};

		this.orRequestWrapperService
			.createORRequestSameVisit(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.isShowORFrom = false;
					this.cdr.detectChanges();
					this.updatedInfo = [];
					const message = this.translocoService.translate("OR request saved successfully", {}, "opd");
					// this.orRequestArray.clear();
					this.orRequestForm.reset();
					this.loadORRequestItemList();
					this.isFormArrayUpdated = false;
					this.utilityService.showSnackBarCloseLabel(message);
					this.isShowORFrom = true;
					this.cdr.detectChanges();
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	deleteORRequest(id: any, index: number) {
		this.orRequestWrapperService
			.deleteORRequest(id)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.orRequestArray.removeAt(index);
					this.matDialog.closeAll();
					const message = this.translocoService.translate("deleted_successfully", {}, "opd");
					this.utilityService.showSnackBarCloseLabel(message);
					this.updatedInfo.splice(index, 1);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	public updateORRequestFromReview(payload: any) {
		let formData = ORRequestPayload.mapFromFormModel(payload as ORRequestFormModel);

		let finalAnesType: any[] = formData.anes_type?.length
			? formData.anes_type.map(id => {
					return { anes_type: id };
			  })
			: [];
		formData["anes_type"] = finalAnesType;
		formData["co_surgeons"] = formData.co_surgeon_list || [];
		formData["anesthetists"] = formData.anesthetist_list || [];

		this.orRequestWrapperService
			.updateORRequestSameVisit(payload.id, formData)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.orReviewListAPIListener$.next({ callAPI: true });
					const message = this.translocoService.translate("OR request updated successfully", {}, "opd");
					this.utilityService.showSnackBarCloseLabel(message);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	private getEnumData() {
		this.sharedWrapperService
			.getEnumType({ enum_type: EnumTypesApiEnum.LANGUAGE_TEMPLATE })
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					this.languageOptions = res;
				}
			});
	}

	public printClicked(data: any, index?: number) {
		console.log(getDateObject(data.created_at, "DD-MM-YYYY, hh:mm a"));
		console.log(formatLocalDateTime(getDateObject(data.created_at, "DD-MM-YYYY, hh:mm a"), "HH:mm"));

		const dialogRef = this.matDialog.open(PrintModalComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM,
			data: {
				fetchApi: this.printOrRequest,
				filters: {
					id: data.id,
					request_time: formatDateTime(getDateObject(data.created_at, "DD-MM-YYYY, hh:mm a"), "HH:mm")
				},
				showPrintLang: true
			}
		});
	}

	public printOrRequest = (filters: { id: number; th_lang: boolean }) => {
		return this.orRequestWrapperService.printOrRequest(filters);
	};
	public handleDiagnosisData(data:any){
		this.DiagnosisData=data
	}
}
