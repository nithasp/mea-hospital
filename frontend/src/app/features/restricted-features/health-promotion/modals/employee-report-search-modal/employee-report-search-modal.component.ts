import { debounceTime, distinctUntilChanged, finalize } from "rxjs";
import { Component, Inject, OnInit } from "@angular/core";
import { FormControl } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEBOUNCE_TIME } from "@shared/constants/utility";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { PersonnelInformationSearchModalComponent } from "../../../setting/shared-modal/personnel-information-search-modal/personnel-information-search-modal.component";
import { HealthCareWrapperService } from "../../core/services/wrapper/health-care-wrapper.service";
import { IHealthComunityFilters } from "../../../setting/core/interfaces/base/IFilters";
import { IManageUserInfoUser } from "../../core/interfaces/http/ISetting";
import { ICommunityHealth } from "../../core/interfaces/http/ICommunityHealth";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";

@Component({
	selector: "app-employee-report-search-modal",
	templateUrl: "./employee-report-search-modal.component.html",
	styleUrls: ["./employee-report-search-modal.component.scss"],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})
export class EmployeeReportSearchModalComponent extends BaseComponent implements OnInit {
	isLoading: boolean = false;

	searchValue = new FormControl<string>("");

	columnForFamily = ["ลำดับ", "ชื่อ-นามสกุล", "เพศ", "รหัสพนักงาน", "บัตรประชาชน", "เบอร์โทรศัพท์"];

	selectedEmployee: ICommunityHealth[] = [];
	employeeData: ICommunityHealth[] = [];
	pageConfig: IHealthComunityFilters = {
		page: 1,
		per_page: -1,
		search_word: ""
	};

	constructor(
		private matDialogRef: MatDialogRef<PersonnelInformationSearchModalComponent>,
		private utilityService: UtilityService,
		private healthCareWrapperService: HealthCareWrapperService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			manageUserInfo: IManageUserInfoUser[];
		}
	) {
		super();
	}

	ngOnInit() {
		this.handleChangeValueSearch();
	}

	handleChangeValueSearch() {
		this.searchValue.valueChanges
			.pipe(this.pickUntil(), debounceTime(DEBOUNCE_TIME), distinctUntilChanged())
			.subscribe({
				next: response => {
					if (response && response.trim() !== "") {
						this.pageConfig.search_word = response;
						this.loadInfoPeopleList(response as string);
					} else this.employeeData = [];
				}
			});
	}

	loadInfoPeopleList(search: string) {
		this.isLoading = true;

		this.healthCareWrapperService
			.getEmployeeReport(this.pageConfig) // TODO: add keys forwarder_type
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					const selectedEmployeeData = response.items.filter(i => {
						return !this.data.manageUserInfo.some((x: IManageUserInfoUser) => x.employee_id === i.id);
					});
					this.employeeData = selectedEmployeeData;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	onClickSelectedItem(rowData: ICommunityHealth) {
		if (this.selectedEmployee.some((r: ICommunityHealth) => r.id.toString().includes(rowData.id.toString()))) {
			this.selectedEmployee = this.selectedEmployee.filter((r: ICommunityHealth) => r.id !== rowData.id);
		} else {
			this.selectedEmployee.push(rowData);
		}
	}

	displayActiveness(employeeId: number | undefined) {
		if (
			this.selectedEmployee.some((r: ICommunityHealth) => !r.id.toString().split(" ").indexOf(employeeId!.toString()))
		) {
			return true;
		}
		return false;
	}

	addEmployee() {
		this.matDialogRef.close({ newEmployee: this.selectedEmployee });
	}
}
