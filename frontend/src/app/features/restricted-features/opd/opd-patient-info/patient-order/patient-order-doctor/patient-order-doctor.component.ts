import { Component, Input, OnChanges, OnInit, SimpleChanges } from "@angular/core";
import { FormControl } from "@angular/forms";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IDoctorInfo } from "@shared/models/interfaces/http/IStaff";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { IPatientOrderDoctor } from "./patient-order";
import { merge } from "rxjs";
import { CommonModule } from "@angular/common";
import { SelectComponent } from "@ui/controls/select/select.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";

@Component({
	selector: "app-patient-order-doctor",
	templateUrl: "./patient-order-doctor.component.html",
	styleUrls: ["./patient-order-doctor.component.scss"],
	standalone: true,
	imports: [CommonModule, TranslocoModule, SelectComponent, InputCheckboxComponent],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "ipd" }]
})
export class PatientOrderDoctorComponent extends BaseComponent implements OnInit, OnChanges, IPatientOrderDoctor {
	@Input() mode: "add" | "edit" = "add";
	@Input() module: string;
	@Input() componentFrom: string = "";
	@Input() behalf_data: any;

	public currentPatientVisit: VisitViewModel;
	public onBehalfControl: FormControl<boolean> = new FormControl();
	public doctorControl: FormControl<string> = new FormControl();
	public organizationId: string;

	constructor(
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private sharedWrapperService: SharedWrapperService,
		private staffWrapperService: StaffWrapperService,
		private router: Router,
		private opdRequestStateService: OPDRequestStateService,
		private ipdRequestStateService: IPDRequestStateService,
		private companyWrapperService: CompanyWrapperService
	) {
		super();
	}

	public form(): { onBehalfControl: FormControl<boolean>; doctorControl: FormControl<string> } {
		return {
			onBehalfControl: this.onBehalfControl,
			doctorControl: this.doctorControl
		};
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["behalf_data"]) {
			let DocId = this.behalf_data?.value[0]?.on_behalf_data?.id_ulid;
			if (this.mode === "edit" && typeof DocId === "string") {
				this.doctorControl.setValue(DocId);
				this.onBehalfControl.setValue(true);
			}
		}
	}

	ngOnInit(): void {
		this.getCompanyDetails();

		const currentRoute = this.router.routerState.snapshot.url;
		merge(this.opdRequestStateService._currentOPDVisit$, this.ipdRequestStateService._currentIPDVisit$)
			.pipe(this.pickUntil())
			.subscribe(res => {
				if (res) {
					this.currentPatientVisit = res;
				}
			});
	}

	private getCompanyDetails() {
		this.companyWrapperService.getFirstCompanyDetails().subscribe({
			next: data => {
				if (!data?.idUlid) {
					return;
				}
				this.organizationId = data?.idUlid;
			}
		});
	}

	public doctorListApi = (pageConfig: ICommonFilters, search: string) => {
		if (this.doctorControl.value) {
			pageConfig.q.selectedIdOnTop = [this.doctorControl.value];
		}
		pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };
		pageConfig.q.filters = { status: true };
		return this.staffWrapperService.getAllDoctorListForAutocomplete(this.organizationId, pageConfig).pipe();
	};

	public onBehalfSelectionChange(isChecked: boolean) {
		console.log(isChecked);
	}

	public onSelectedDoctorChanges(data: AutoCompleteOption<IDoctorInfo>) {
		const selectedData = data as AutoCompleteOption<IDoctorInfo>;
	}
}
