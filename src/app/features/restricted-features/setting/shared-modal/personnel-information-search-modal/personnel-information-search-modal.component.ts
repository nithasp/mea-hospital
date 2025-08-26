import { debounceTime, distinctUntilChanged, finalize } from "rxjs";

import { Component, Inject, OnInit } from "@angular/core";
import { FormControl } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEBOUNCE_TIME, DEFAULT_PAGE_SIZE, DIALOG_WIDTH } from "@shared/constants/utility";
import { DepartmentEntityEnum } from "@shared/enums/department-entity.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { MsoTypeEnum } from "@shared/enums/mso-type.enum";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { formatToThaiDate } from "@shared/functions/date.functions";
import { SpecialityFormModel } from "@shared/models/forms/department.form";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { SpecialityViewModel } from "@shared/models/view/department.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { PatientSearchViewModel } from "../../../patient-referral/core/models/views/patient-search.view";
import { PatientReferralWrapperService } from "../../../patient-referral/core/services/wrapper/patient-referral-wrapper.service";
import { ConfirmActionModalComponent } from "../confirm-action-modal/confirm-action-modal.component";


@Component({
	selector: "app-personnel-information-search-modal",
	templateUrl: "./personnel-information-search-modal.component.html",
	styleUrls: ["./personnel-information-search-modal.component.scss"]
})
export class PersonnelInformationSearchModalComponent extends BaseComponent implements OnInit {
	isLoading = false;
	isSubmitting = false;
	companyDetails: CompanyViewModel | null = null;
	activeLanguage = TranslationLanguageEnum.ENGLISH;

	msoTypes: IMasterData[] = [];
	radioMSOType: IRadio[] = [];

	departmentEntityEnum = DepartmentEntityEnum;
	translationLanguageEnum = TranslationLanguageEnum;
	msoTypeEnum = MsoTypeEnum;

	specialityListOptions: Array<AutoCompleteOption<SpecialityViewModel>> = [];
	selectedSpecialities: Array<SpecialityFormModel> = [];
	resetFlag: boolean = true;
	patientData: PatientSearchViewModel[] = [];
	searchValue = new FormControl<string>("");

	itemPatientSelected: PatientSearchViewModel = {
		employee: {
			address: "",
			age: "",
			birthday: "",
			branch: "",
			citizen_id: "",
			code: "",
			department: "",
			discipline: "",
			division: "",
      division_id: 0,
			divisionId: 0,
			ethnicity: "",
			id: 0,
			identification_number: "",
			marital_status: "",
			mobile: "",
			name: "",
			nationality: "",
			position: "",
			religion: "",
			section: "",
			sex: "",
			work_period: "",
			working_status: "",
			employee_id: 0,
			employee_code: ""
		},
		patient: {
			address: "",
			age: "",
			citizen_id: "",

			passport_number: "",
			division_id: "",
			division: "",

			code: "",
			forwarding_person: 0,
			id: 0,
			mobile: "",
			name: "",
			position: "",
			relationships: 0,
			relationships_text: "",
			sex: "",
			working_status: "",
			date_die: "",
			relationshipName: "",
			status_die: 0
		}
	};

	masterDataEnum = MasterDataEnum;
	isEmployee = this.data?.isEmployee;
	forwarderType: "0" | "1" | "2" = "0";

	columnForEmployee = [
		"ลำดับ",
		"ชื่อ-นามสกุล",
		"เพศ",
		"สถานะ",
		"รหัสผู้ป่วย",
		"รหัสพนักงาน",
		"บัตรประชาชน",
		"เบอร์โทรศัพท์"
	];
	columnForFamily = [
		"ลำดับ",
		"ชื่อ-นามสกุล",
		"ความสัมพันธ์",
		"เพศ",
		"สถานะ",
		"รหัสผู้ป่วย",
		"รหัสพนักงาน",
		"บัตรประชาชน",
		"เบอร์โทรศัพท์"
	];
	showDiedWarning = this.data.showDiedWarning;

	currentPatientCode: string;
	initPageFilter = { page: 0, per_page: DEFAULT_PAGE_SIZE };
	pageIndex: number = this.initPageFilter.page;
	pageSize: number = this.initPageFilter.per_page;
	length: number = 0;

	pageConfig: any = {
		page: 1,
		per_page: DEFAULT_PAGE_SIZE,
    forwarder_type: "0"
	};

	// new add
	formatToThaiDate = formatToThaiDate;

	constructor(
		private translocoService: TranslocoService,
		private matDialogRef: MatDialogRef<PersonnelInformationSearchModalComponent>,
		private matDialog: MatDialog,
		private patientReferralWrapperService: PatientReferralWrapperService,
		private utilityService: UtilityService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			// modalSearchType: string;
			// TODO: #SCW1 add separate person type for modal search, [employee, employee's family, outside]
			isEmployee?: boolean;
			showDiedWarning?: boolean;
		}
	) {
		super();
	}

	ngOnInit() {
		// this.loadInfoPeopleList("");
		this.handleChangeValueSearch();
	}

	handleChangeValueSearch() {
		this.searchValue.valueChanges
			.pipe(this.pickUntil(), debounceTime(DEBOUNCE_TIME), distinctUntilChanged())
			.subscribe({
				next: response => {
					if (response && response.trim() !== "") {
            this.pageConfig.page = 1;
						this.loadInfoPeopleList(response as string);
					} else this.patientData = [];
				}
			});
	}

	loadInfoPeopleList(search: string = "") {
		this.isLoading = true;
    this.pageConfig.forwarder_type = this.isEmployee === true ? "1" : this.isEmployee === false ? "2" : "0";
    this.pageConfig.search = this.searchValue.getRawValue(),
		this.patientReferralWrapperService
			.getPatientList(this.pageConfig) // TODO: add keys forwarder_type
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.patientData = response.items;
          this.pageIndex = response.page - 1;
					this.length = response.total_record!;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	addEmployeeOrPatient() {
		if (this.itemPatientSelected.patient.code) {
			if (!!this.showDiedWarning && this.itemPatientSelected.patient.status_die === 2) {
				this.openWarningDiedPersonDialog();
			} else {
				this.matDialogRef.close({ dataPatientSearch: this.itemPatientSelected });
			}
		} else {
			this.utilityService.displayErrorSnackbarWithMessage("please select patient");
		}
	}

	onClickSelectedItem(rowData: PatientSearchViewModel) {
		this.itemPatientSelected = rowData;
	}

	openWarningDiedPersonDialog() {
		const dateDie = formatToThaiDate(this.itemPatientSelected.patient.date_die);
		this.matDialog
			.open(ConfirmActionModalComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					icon: "warning-rounded",
					title: this.translocoService.selectTranslate("แจ้งเตือนข้อมูลบุคคลากร", {}, "setting"),
					description: this.translocoService.selectTranslate(
						this.itemPatientSelected.patient.forwarding_person === 1
							? `พนักงานเจ้าของสิทธิเสียชีวิตแล้วเมื่อวันที่ ${dateDie} ต้องการดำเนินการต่อหรือไม่?`
							: `ผู้ป่วยเสียชีวิตแล้วเมื่อวันที่ ${dateDie} ต้องการดำเนินการต่อหรือไม่`,
						{},
						"setting"
					),
					confirmButton: {
						text: "Confirm",
						icon: "warning-rounded",
						color: "primary"
					}
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
					if (response) {
						this.matDialogRef.close({ dataPatientSearch: this.itemPatientSelected });
					}
				}
			});
	}

  pageChange(event?: PageEvent) {
    if(event?.pageSize !== this.pageConfig.per_page) {
      this.pageConfig.page = 1;
      this.pageConfig.per_page = event!.pageSize;
    } else {
      this.pageConfig.page = event!.pageIndex + 1;
    }
    this.pageConfig.search = this.searchValue.getRawValue(),
    this.loadInfoPeopleList();
	}
}