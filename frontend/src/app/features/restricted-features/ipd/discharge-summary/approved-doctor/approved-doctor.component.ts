import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Input, OnInit } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import {
	DISCHARGE_NOTE_MAXLENGTH_VALIDATOR,
	IIpdDischargeSummaryForm
} from "@shared/models/forms/ipd-discharge-summary.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IDoctorInfo } from "@shared/models/interfaces/http/IStaff";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { filter, finalize, map, shareReplay, switchMap } from "rxjs";

@Component({
	selector: "app-approved-doctor",
	templateUrl: "./approved-doctor.component.html",
	styleUrls: ["./approved-doctor.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class ApprovedDoctorComponent implements OnInit {
	@Input({ required: true }) form: FormGroup<IIpdDischargeSummaryForm>;
  isViewOnly: boolean=false;

	protected doctorListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = this.form.value.doctorUuid ? [this.form.value.doctorUuid] : [];

		pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };
		pageConfig.q.filters = {
			departmentIdUlids: [],
			status: true
		};

		return this._companyWrapperService
			.getFirstCompanyDetails()
			.pipe(
				filter(res => !!res.idUlid),
				map(res => res.idUlid),
				shareReplay()
			)
			.pipe(
				switchMap(res => this._opdWrapperService.getAllDoctorListForAutocomplete(res, pageConfig)),
				finalize(() => {
					this._cdr.markForCheck();
				})
			);
	};

	protected readonly DISCHARGE_NOTE_MAXLENGTH_VALIDATOR = DISCHARGE_NOTE_MAXLENGTH_VALIDATOR;

	constructor(
		private _opdWrapperService: OpdWrapperService,
		private _companyWrapperService: CompanyWrapperService,
		private _cdr: ChangeDetectorRef,
    private _activatedRoute: ActivatedRoute
	) {}

	ngOnInit() {
    this.isViewOnly = this._activatedRoute.snapshot.data["isViewOnly"] ?? false;
  }

	protected onApproveByChanges(data?: AutoCompleteOption<IDoctorInfo>): void {
		this.form.controls.doctorName.setValue(data?.value as string);
	}
}
