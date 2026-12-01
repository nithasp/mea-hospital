import { debounceTime, distinctUntilChanged, finalize } from "rxjs";
import { Component, Inject, OnInit } from "@angular/core";
import { FormControl } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEBOUNCE_TIME } from "@shared/constants/utility";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { PersonnelInformationSearchModalComponent } from "../../../setting/shared-modal/personnel-information-search-modal/personnel-information-search-modal.component";
import { HealthCareWrapperService } from "../../core/services/wrapper/health-care-wrapper.service";
import { IEmployeeFilters } from "../../../setting/core/interfaces/base/IFilters";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { IEmployeeInfo } from "../../core/interfaces/http/IEmployee";
import { IHealthTeamEmployeeUser } from "../../core/interfaces/http/IHealthTeam";

@Component({
	selector: "app-employee-search-modal",
	templateUrl: "./employee-search-modal.component.html",
	styleUrls: ["./employee-search-modal.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})
export class EmployeeSearchModalComponent extends BaseComponent implements OnInit {
	isLoading: boolean = false;

	searchValue = new FormControl<string>("");

	columnForFamily = ["ลำดับ", "รหัสพนักงาน", "ชื่อ-นามสกุล", "เพศ", "บัตรประชาชน", "เบอร์โทรศัพท์"];

	selectedEmployee: IHealthTeamEmployeeUser[] = [];
	employeeData: IHealthTeamEmployeeUser[] = [];
	pageConfig: IEmployeeFilters = {
		word: ""
	};

	constructor(
		private matDialogRef: MatDialogRef<PersonnelInformationSearchModalComponent>,
		private utilityService: UtilityService,
		private healthCareWrapperService: HealthCareWrapperService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			teamUserInfo: IHealthTeamEmployeeUser[];
			divisionValue: string;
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
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	loadInfoPeopleList(search: string) {
		this.isLoading = true;

		this.healthCareWrapperService
			.getEmployee(this.pageConfig) // TODO: add keys forwarder_type
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					const selectedEmployeeData = response.items
						.filter(i => i.division === this.data.divisionValue)
						.filter(i => !this.data.teamUserInfo.some((x: IHealthTeamEmployeeUser) => x.id === i.id));
					this.employeeData = selectedEmployeeData;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	onClickSelectedItem(rowData: IEmployeeInfo) {
		if (this.selectedEmployee.some((r: IEmployeeInfo) => r.id.toString().includes(rowData.id.toString()))) {
			this.selectedEmployee = this.selectedEmployee.filter((r: IEmployeeInfo) => r.id !== rowData.id);
		} else {
			this.selectedEmployee.push(rowData);
		}
	}

	displayActiveness(employeeId: number | undefined) {
		if (this.selectedEmployee.some((r: IEmployeeInfo) => !r.id.toString().split(" ").indexOf(employeeId!.toString()))) {
			return true;
		}
		return false;
	}

	addEmployee() {
		this.matDialogRef.close({ newEmployee: this.selectedEmployee });
	}
}
