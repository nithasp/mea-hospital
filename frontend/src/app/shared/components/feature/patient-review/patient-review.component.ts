import { finalize, Observable } from "rxjs";
import { groupBy } from "lodash";

import { CommonModule } from "@angular/common";
import {
	ChangeDetectorRef,
	Component,
	EventEmitter,
	Input,
	OnChanges,
	OnInit,
	Output,
	SimpleChanges
} from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { getFullName } from "@shared/functions";
import { SpecialityFormModel } from "@shared/models/forms/department.form";
import { PatientReviewForm } from "@shared/models/forms/patient-review.form";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IPatientReviewSideDetails } from "@shared/models/interfaces/http/IChiefComplaint";
import { DiagnosisViewModel } from "@shared/models/view/chief-complaint.view";
import { ClinicViewModel } from "@shared/models/view/clinic.view";
import { SpecialityViewModel } from "@shared/models/view/department.view";
import { HospitalViewModel } from "@shared/models/view/hospital.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AppointmentWrapperService } from "@shared/services/local-services/wrapper/appointment-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { IconComponent } from "@ui/icon/icon.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { PatientReviewTimelineComponent } from "../patient-review-timeline/patient-review-timeline.component";

@Component({
	selector: "app-patient-review",
	standalone: true,
	templateUrl: "./patient-review.component.html",
	styleUrls: ["./patient-review.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }],
	imports: [CommonModule, IconComponent, TranslocoModule, BlockEmptyComponent, PatientReviewTimelineComponent]
})
export class PatientReviewComponent extends BaseComponent implements OnInit, OnChanges {
	@Input({ required: true }) patientId: string;
	@Input({ required: true }) visitId: string;
	@Input() isPaddingSmall: boolean = false;
	@Input() isScrollGuideAd: boolean = true;
	@Input() isExpandToggle: boolean = true;
	@Input() isPatientReview: boolean = true;
	@Input() sidebarTitle: string = "";
	@Input() isSidebarTitle: string = "";
	@Input() isParentCall: boolean = false;
	@Input() apiCall: () => Observable<IPageableData<DiagnosisViewModel>>;
	@Input() isEdit: boolean = false;
	@Input() isExpand?: boolean = false;
	@Output() selectedVisitId = new EventEmitter<string>();
	@Output() selectedVisitChange = new EventEmitter<VisitViewModel>();
	patientReview: DiagnosisViewModel[] = [];
	selectedId: string;
	groupedDiagnosisData: IPatientReviewSideDetails[] = [];
	reviewPatientForm: FormGroup<PatientReviewForm>;
	specialityListOptions: Array<AutoCompleteOption<SpecialityViewModel>> = [];
	selectedSpecialities: Array<SpecialityFormModel> = [];
	resetFlag: boolean = true;
	oldVisitList: any[];
	opdFilterSelected: boolean = false;
	ipdFilterSelected: boolean = false;
	visitOriginType: any[] = [];

	constructor(
		private formBuilder: FormBuilder,
		private opdWrapperService: OpdWrapperService,
		private utilityService: UtilityService,
		private cdr: ChangeDetectorRef,
		private appointmentWrapperService: AppointmentWrapperService,
		private autocompleteService: AutocompleteService
	) {
		super();
	}

	ngOnInit() {
		this.initForm();
		this.getRediagnosisData();
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes["isEdit"] && !changes["isEdit"].firstChange) {
			this.getRediagnosisData();
		}
	}

	initForm() {
		this.reviewPatientForm = this.formBuilder.group(new PatientReviewForm());
		this.getVisitType();
	}

	setSpecialityData(event: Array<AutoCompleteOption<SpecialityViewModel>> | AutoCompleteOption<SpecialityViewModel>) {
		if (Array.isArray(event)) {
			this.selectedSpecialities = event.map(item => SpecialityFormModel.mapFromViewModel(item.data));
		}
	}

	private getVisitType() {
		this.autocompleteService.getMasterType(MasterDataEnum.VISIT_ORIGIN).subscribe({
			next: response => {
				this.visitOriginType = response;
				// this.getPatientOldVisits();
				this.onSelectOpd(true);
				this.onSelectIpd(true);
			}
		});
	}

	onSelectOpd(isSelected: boolean) {
		this.opdFilterSelected = isSelected;
		let opdOriginId = this.visitOriginType.find(origin => origin.value === "OPD")?.id;
		let ids: any = [];
		if (this.pageConfigV1.q.filters) {
			ids = this.pageConfigV1.q.filters.visitOrigin || [];
			ids = [...new Set([...ids, opdOriginId])];
		}

		if (this.opdFilterSelected) {
			this.pageConfigV1.q.filters = { ...this.pageConfigV1.q.filters, visitOrigin: ids };
		} else {
			if (this.pageConfigV1.q.filters) {
				let existingIds: any = this.pageConfigV1.q.filters.visitOrigin;
				let finalIds = existingIds.filter((item: any) => item !== opdOriginId);
				if (!this.ipdFilterSelected) {
					delete this.pageConfigV1.q.filters.visitOrigin;
				} else {
					this.pageConfigV1.q.filters.visitOrigin = finalIds;
				}
			}
		}
		// this.getPatientOldVisits()
	}

	onSelectIpd(isSelected: boolean) {
		this.ipdFilterSelected = isSelected;
		let ipdOriginId = this.visitOriginType.find(origin => origin.value === "IPD")?.id;
		let ids: any = [];
		if (this.pageConfigV1.q.filters) {
			ids = this.pageConfigV1.q.filters.visitOrigin || [];
			ids = [...new Set([...ids, ipdOriginId])];
		}

		if (this.ipdFilterSelected) {
			this.pageConfigV1.q.filters = { ...this.pageConfigV1.q.filters, visitOrigin: ids };
		} else {
			if (this.pageConfigV1.q.filters) {
				let existingIds: any = this.pageConfigV1.q.filters.visitOrigin;
				let finalIds = existingIds.filter((item: any) => item !== ipdOriginId);
				if (!this.opdFilterSelected) {
					delete this.pageConfigV1.q.filters.visitOrigin;
				} else {
					this.pageConfigV1.q.filters.visitOrigin = finalIds;
				}
			}
		}
		// this.getPatientOldVisits()
	}

	toggleHandle() {
		this.isExpand = !this.isExpand;
	}

	getRediagnosisData() {
		const obs$ = this.isParentCall
			? this.apiCall()
			: this.opdWrapperService.getDiagnosisData(this.patientId, {} as ICommonFilters);

		obs$.pipe(this.pickFirstOrUntil()).subscribe({
			next: response => {
				if (response) {
					this.patientReview = response?.items.filter(item => this.visitId !== item.patientVisitIdUlid);
					const groupedData = groupBy(this.patientReview, "visitId");
					this.groupedDiagnosisData = Object.keys(groupedData).map(item => {
						return {
							date: groupedData[item][0].visitDateTime,
							diagnoses: groupedData[item],
							visitId: item,
							doctor: groupedData[item][0]?.patientVisit?.doctor
						};
					});
					this.cdr.detectChanges();
				}
			},
			error: err => this.utilityService.displayErrorSnackbar(err)
		});
	}

	getSpecialities(selectionOption: HospitalViewModel | ClinicViewModel) {
		// let obs$: Observable<HospitalViewModel | ClinicViewModel> = EMPTY;
		// if (this.isHospitalSelected()) {
		// 	obs$ = this.hospitalWrapperService.getHospital(selectionOption.idUlid as string);
		// } else {
		// 	obs$ = this.clinicWrapperService.getClinic(selectionOption.idUlid as string);
		// }
		// obs$.pipe(this.pickUntil()).subscribe({
		// 	next: response => {
		// 		this.setSpecialityOptions(response?.specialities);
		// 	}
		// });
	}

	onTimelineClicked(item: IPatientReviewSideDetails) {
		this.selectedId = item.visitId;
		this.selectedVisitId.emit(item.visitId);
	}

	private setSpecialityOptions(data: SpecialityViewModel[]) {
		this.specialityListOptions = data.map(specialty => ({
			id: specialty.idUlid,
			value: specialty.title,
			data: specialty
		}));
	}

	isFilterLoading: boolean = false;
	pageConfigV1: ICommonFilters = {
		q: {
			filters: {},
			searches: {},
			pageSize: DEFAULT_PAGE_SIZE
		},
		page: 1
	};

	getPatientOldVisits() {
		this.isFilterLoading = true;
		this.appointmentWrapperService
			.getPatientVisit(this.patientId, this.pageConfigV1)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isFilterLoading = false))
			)
			.subscribe({
				next: response => {
					this.oldVisitList = response;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	onLoadVisitTreatments(visitData: any) {
		this.selectedVisitChange.emit(visitData);
		this.selectedVisitId.emit(visitData.visitIdUlid);
	}

	getDoctorName(data: any) {
		return getFullName("", data.firstName, data.middleName, data.lastName);
	}

	getAppCardBgColor(visitID: string): string {
		const cardClass = "hover:!bg-primary-100";
		if (visitID === this.visitId) {
			return `!bg-primary-100 ${cardClass}`;
		} else {
			return cardClass;
		}
	}
}
