import { EMPTY } from "rxjs";

import { ChangeDetectorRef, Component, Input, OnChanges, OnInit, SimpleChanges, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { BaseComponent } from "@shared/components/base/base.component";
import { validatorFnType } from "@shared/models/computed-types/types";
import { AssignTeamsForm, AssignTeamsFormModel } from "@shared/models/forms/app-user.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { TeamWrapperService } from "@shared/services/local-services/wrapper/team-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";
import { SelectComponent } from "@ui/controls/select/select.component";

@Component({
	selector: "app-user-teams-form",
	templateUrl: "./user-teams-form.component.html",
	styleUrls: ["./user-teams-form.component.scss"]
})
export class UserTeamsFormComponent extends BaseComponent implements OnInit, OnChanges {
	@ViewChild("teamSelect") private _teamSelect: SelectComponent;

	@Input() locallyAssignedTeams: AssignTeamsFormModel[] = [];
	@Input() staffIdUlid: string | null;

	teamsFormGroup: FormGroup<AssignTeamsForm>;
	teamsFlag: boolean = false;
	selectInstitutionMessage: string = "";
	pageConfig: ICommonFilters = {
		q: {
			filters: {}
		}
	};
	currentCompanyDetail: string;
	currentInstituionType: string;

	constructor(
		private formBuilder: FormBuilder,
		private teamWrapperService: TeamWrapperService,
		private changeDetectorRef: ChangeDetectorRef,
		private departmentWrapperService: DepartmentWrapperService,
	) {
		super();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["staffIdUlid"] && !changes["staffIdUlid"].firstChange) {
			if (this.staffIdUlid) {
				this.pageConfig.q.filters = { staffIdUlids: [this.staffIdUlid] };
				this.teamsFormGroup.reset();
				this.teamsFormGroup.controls.parentMsoTypeId.enable();
				this.locallyAssignedTeams = [];
			}
		}
	}

	ngOnInit(): void {
		this.getCompanyDetail();
		this.initializeForm();
	}

	initializeForm() {
		this.teamsFormGroup = this.formBuilder.group(<AssignTeamsForm>new AssignTeamsForm());
		if (!this.staffIdUlid) {
			this.teamsFormGroup.controls.parentMsoTypeId.disable();
		} else {
			this.pageConfig.q.filters = { staffIdUlids: [this.staffIdUlid] };
		}
	}

	addNewForm(isEditMode?: boolean) {
		this.teamsFormGroup.markAllAsTouched();
		if (this.teamsFormGroup.invalid) {
			return;
		}

		this.locallyAssignedTeams.push(this.teamsFormGroup.value as AssignTeamsFormModel);
		this.resetForm();
	}

	resetForm() {
		const parentMsoTypeId = this.teamsFormGroup.controls.parentMsoTypeId.value;
		const parentMsoTypeLabel = this.teamsFormGroup.controls.parentMsoTypeLabel.value;
		this.teamsFormGroup.reset();
		this.teamsFlag = !this.teamsFlag;
		this.teamsFormGroup.controls.parentMsoTypeId.patchValue(parentMsoTypeId, { emitEvent: false });
		this.teamsFormGroup.controls.parentMsoTypeLabel.patchValue(parentMsoTypeLabel, { emitEvent: false });
	}

	staffFormValue: validatorFnType<FormGroup<AssignTeamsForm>> = () => {
		let formValue: Array<keyof FormGroup<AssignTeamsForm>["controls"]> = ["teamId"];

		return {
			group: this.teamsFormGroup,
			fields: formValue
		};
	};

	onInstitutionChange($event: void | string) {
		if ($event) {
			this.teamsFormGroup.controls.institutionLabel.patchValue($event);
		}
		this.teamsFormGroup.controls.teamId.reset();
		this.teamsFlag = !this.teamsFlag;
	}

	onInstitutionTypeChange(event: void | string) {
		this.currentInstituionType = event ?? "";
		if(event === "Company") {
			this.teamsFormGroup.controls.institutionId.patchValue(this.currentCompanyDetail);
			this.teamsFormGroup.controls.teamId.reset();
			this._teamSelect.loadDataFromServer();
			this.teamsFlag = !this.teamsFlag;
		}
	}

	getCompanyDetail(){
    this.departmentWrapperService
			.getCompanyDetail()
			.pipe(this.pickFirstOrUntil())
			.subscribe({ next: company => {
        if(company && company.length) this.currentCompanyDetail = company[0].idUlid;
      }});
  }

	private detectChange() {
		this.changeDetectorRef.detectChanges();
	}

	getTeams = (pageConfig: ICommonFilters, search: string) => {
		if (this.teamsFormGroup.controls.institutionId.value) {
			pageConfig.q.filters = { ...pageConfig.q.filters, msoIdUlid: this.teamsFormGroup.controls.institutionId.value };
			this.selectInstitutionMessage = "";
			this.detectChange();
			return this.teamWrapperService.getAllTeamAutoComplete(pageConfig);
		}
		this.selectInstitutionMessage = "Please select Institution";
		this.detectChange();
		return EMPTY;
	};

	onTeamsChanged($event: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		const team = $event as AutoCompleteOption<any>;
		if (team) this.teamsFormGroup.controls.teamLabel.patchValue(team.value as string);
	}

	removeMaintenanceDetail(teamDetails: AssignTeamsFormModel, i: number) {
		this.locallyAssignedTeams.splice(i, 1);
	}
}
