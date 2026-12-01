import { EMPTY, forkJoin } from "rxjs";
import { finalize, map } from "rxjs/operators";

import { DOCUMENT } from "@angular/common";
import { Component, Inject, OnDestroy, OnInit, Renderer2, TemplateRef, ViewChild } from "@angular/core";
import { FormBuilder, FormControl, FormRecord } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MODAL_HEIGHT_FULL, MODAL_WIDTH_FULL } from "@shared/constants/utility";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { PatientStatusEnum } from "@shared/enums/patient-status.enum";
import { SeverityEnum } from "@shared/enums/severityEnum";
import { getSeverityStatusColor, getSeverityStatusIcon } from "@shared/functions/mass-add-utility.function";
import { isNullOrUndefined } from "@shared/functions/utility.functions";
import { MassAddListForm } from "@shared/models/forms/patient.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IPatient } from "@shared/models/interfaces/http/IPatient";
import { MassAddPayload } from "@shared/models/payload/mass-add.payload";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { MassAddWrapperService } from "@shared/services/local-services/wrapper/mass-add-wrapper.service";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";
import { IChipSet, IChipStatus } from "@ui/chips/chips.interfaces";
import { GroupSelectSearchFormModel } from "@ui/controls/group-select-search/group-select-search.form";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { Status } from "@ui/shared-resources/computed-types/status.type";
import { PatientInfoPrintModalComponent } from "@shared/components/feature/patient-info-print-modal/patient-info-print-modal.component";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";


@Component({
	selector: "app-mass-add-list",
	templateUrl: "./mass-add-list.component.html",
	styleUrls: ["./mass-add-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "registration" }]
})
export class MassAddListComponent extends BaseComponent implements OnInit, OnDestroy {
	@ViewChild("patientName") patientName: TemplateRef<any>;
	@ViewChild("patientPriority") patientPriority: TemplateRef<any>;
	@ViewChild("registered") registered: TemplateRef<any>;
	@ViewChild("action") action: TemplateRef<any>;

	organizationId: string;
	isResetPatientList: boolean;
	isSubmitting = false;
	patientFilterKey: string[] = ["id", "firstName", "middleName", "lastName"];

	numberOfRowsInput: FormControl<number | null> = new FormControl<number | null>(null);
	massAddForms: MassAddListForm[] = [];
	record: FormRecord;
	patientStatusEnum = PatientStatusEnum;
	severityList: IChipStatus[] = [];
	// Static Options
	options: Array<AutoCompleteOption<any>> = [
		{
			id: "id",
			value: "Patient ID",
			displayValue$: this.translocoService.selectTranslate("Patient ID", {}, "registration"),
			data: null
		},
		{
			id: "firstName",
			value: "First Name",
			displayValue$: this.translocoService.selectTranslate("First Name", {}, "registration"),
			data: null
		},
		{
			id: "middleName",
			value: "Middle Name",
			displayValue$: this.translocoService.selectTranslate("Middle Name", {}, "registration"),
			data: null
		},
		{
			id: "lastName",
			value: "Last Name",
			displayValue$: this.translocoService.selectTranslate("Last Name", {}, "registration"),
			data: null
		}
	];

  public patientRegPrintOption: Array<AutoCompleteOption<any>>;
  public patientInfoIDOption: Array<AutoCompleteOption<any>>;
  public langEnumOption: Array<AutoCompleteOption<any>>;

	constructor(
		private translocoService: TranslocoService,
		private patientWrapperService: PatientWrapperService,
		private companyWrapperService: CompanyWrapperService,
		private utilityService: UtilityService,
		private autocompleteService: AutocompleteService,
		private masterDataService: MasterDataService,
		private massAddWrapperService: MassAddWrapperService,
		private router: Router,
		private activatedRoute: ActivatedRoute,
		private matDialog: MatDialog,
		private fb: FormBuilder,
		@Inject(DOCUMENT) private document: Document,
		private renderer: Renderer2,
    private sharedWrapperService: SharedWrapperService,
	) {
		super();
	}

	getPatient = (pageConfig: ICommonFilters, search: string) => {
		if (!search) {
			return EMPTY;
		}
		if (search.length && this.patientFilterKey.length) {
			const id = this.patientFilterKey.indexOf("id") > -1 ? search : undefined;
			const firstName = this.patientFilterKey.indexOf("firstName") > -1 ? search : undefined;
			const middleName = this.patientFilterKey.indexOf("middleName") > -1 ? search : undefined;
			const lastName = this.patientFilterKey.indexOf("lastName") > -1 ? search : undefined;
			// pageConfig.q.filters = { id };
			pageConfig.q.orSearches = { id, firstName, middleName, lastName };
		}
		return this.patientWrapperService.getPatientAutocomplete(this.organizationId, pageConfig).pipe(
			map(response => {
				const selectedPatientIds = this.massAddForms.map(form => form.patientIdUlid.value).filter(id => !!id);
				return response.map(item =>
					selectedPatientIds.includes(item.data?.idUlid as string) ? { ...item, disabled: true } : item
				);
			})
		);
	};

	initialsEng = (pageConfig: ICommonFilters, search: string) => {
		return this.autocompleteService.getMasterType(MasterDataEnum.INITIALS);
	};

	ngOnInit() {
		this.getCompanyDetails();
		this.getSeverities();
		this.addOverlayToolTip();
    this.getPatientInfoEnum();
	}

	getSeverities() {
		this.masterDataService
			.getMasterTypes(MasterDataEnum.SEVERITY)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (!response.items.length) return;
					this.severityList = response.items.reduce((acc, type) => {
						const id = type.idInt;
						const value = type.label;
						const thaiValue = type.thaiLabel;
						const isExisting = acc.some(obj => obj.value === value);
						if (isExisting) {
							return acc;
						}
						return [...acc, { id, value, thaiValue }];
					}, [] as IChipSet[]);
				}
			});
	}

  public getPatientInfoEnum() {
    forkJoin([
      this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.PATIENT_REGISTRATION_PRINT }),
      this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.PATIENT_INFO_ID_CARD }),
      this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.LANGUAGE_TEMPLATE }),
		])
			.pipe()
			.subscribe({
				next: response => {
					this.patientRegPrintOption = response[0] ?? [];
          this.patientInfoIDOption = response[1] ?? [];
          this.langEnumOption = response[2] ?? [];
				},
			});
  }

	onSeverityChange(data: unknown, item: MassAddListForm) {
		if (isNullOrUndefined(data)) return;
		const severity = this.severityList.find(item => item.id === (data as number));
		if (severity) {
			item.severityValue.setValue(severity.value);
			item.severity.setValue(severity.id as number);
			item.severityIcon.setValue(getSeverityStatusIcon(item.severityValue.value as SeverityEnum));
			item.severityColor.setValue(getSeverityStatusColor(item.severityValue.value as SeverityEnum));
		}
	}

	valChange(data: GroupSelectSearchFormModel) {
		this.patientFilterKey = Array.isArray(data.selectedItemIds) ? ([...data.selectedItemIds] as string[]) : [];
	}

	onPatientSelect(selectedValue: unknown, item: MassAddListForm) {
		const patient = selectedValue as AutoCompleteOption<IPatient>;
		if (patient) {
			item.patientIdUlid.setValue(patient.id as string);
			if (patient.data.patientPersonDetail) {
				const { personTitle, firstName, lastName, firstName_th, lastName_th } = patient.data.patientPersonDetail;
				item.firstName.setValue(firstName || firstName_th);
				item.lastName.setValue(lastName || lastName_th);
				item.initial.setValue(personTitle?.idInt);
			}
			this.disableRowControl(item, true);
		} else {
			item.patientIdUlid.setValue(null);
			item.initial.setValue(null);
			item.firstName.setValue(null);
			item.lastName.setValue(null);
			this.enableRowControl(item);
		}
	}

	disableRowControl(item: MassAddListForm, flag = false) {
		item.initial.disable();
		item.firstName.disable();
		item.lastName.disable();
	}

	enableRowControl(item: MassAddListForm, flag = false) {
		item.initial.enable();
		item.firstName.enable();
		item.lastName.enable();
	}

	createVN() {
		if (this.checkValidation()) {
			this.utilityService.showSnackBarCloseLabel(
				this.translocoService.translate("Please fill all required fields", {}, "registration"),
				"error"
			);
			return;
		}
		this.isSubmitting = true;
		const payload: MassAddPayload = MassAddPayload.mapForPayload(this.massAddForms);
		this.massAddWrapperService
			.addPatientBatchList(this.organizationId, payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isSubmitting = false;
				})
			)
			.subscribe({
				next: response => {
					this.utilityService.showSnackBarCloseLabel(
						this.translocoService.translate("Patient batch added successfully.", {}, "registration")
					);
					this.router.navigate([`./${response.idUlid}/visit`], { relativeTo: this.activatedRoute });
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	addRows() {
		this.massAddForms.push(
			...Array.from({ length: this.numberOfRowsInput.value as number }, () => {
				const form = new MassAddListForm();
				if (Array.isArray(this.severityList) && this.severityList.length) {
					form.severityValue.setValue(this.severityList[0].value as string);
					form.severity.setValue(this.severityList[0].id as number);
				}
				form.severityIcon.setValue(getSeverityStatusIcon(form.severityValue.value as SeverityEnum));
				form.severityColor.setValue(getSeverityStatusColor(form.severityValue.value as SeverityEnum) as Status);
				return form;
			})
		);
		this.numberOfRowsInput.reset();
	}

	deleteRow(index: number) {
		if (isNullOrUndefined(index)) return;
		this.massAddForms.splice(index, 1);
	}

	checkValidation() {
		let isInvalid = false;
		this.massAddForms.forEach(formControl => {
			Object.values(formControl).forEach((control: FormControl) => {
				control.markAllAsTouched();
				if (control.invalid) {
					isInvalid = true;
				}
			});
		});
		return isInvalid;
	}

	private getCompanyDetails() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: data => {
					if (!data.idUlid) return;
					this.organizationId = data.idUlid;
					this.isResetPatientList = !this.isResetPatientList;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	openPrintModule(patientId: string | null) {
		if (!patientId) {
			return;
		}

		this.matDialog.open(PatientInfoPrintModalComponent, {
      autoFocus: false,
      width: "920px",
      hasBackdrop: true,
      data: {
				patient_uuid: patientId,
        printMenus: this.patientRegPrintOption,
        patientInfoMenu: this.patientInfoIDOption,
        languageMenu: this.langEnumOption
      }
    })
    .afterClosed()
    .subscribe(result => {});
	}

	addOverlayToolTip() {
		this.renderer.addClass(this.document.body, "tooltip-overlay-container");
	}

	removeOverlayToolTip() {
		this.renderer.removeClass(this.document.body, "tooltip-overlay-container");
	}

	override ngOnDestroy() {
		this.removeOverlayToolTip();
		super.ngOnDestroy();
	}
}
