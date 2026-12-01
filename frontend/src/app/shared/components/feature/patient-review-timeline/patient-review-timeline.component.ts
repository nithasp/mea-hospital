import { finalize } from "rxjs";

import { CommonModule } from "@angular/common";
import { AfterViewInit, Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from "@angular/core";
import { TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { VisitTypeEnum } from "@shared/enums/visit-types.enm";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AppointmentWrapperService } from "@shared/services/local-services/wrapper/appointment-wrapper.service";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderComponent } from "@ui/loaders/loader/loader.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PatientReviewVisitCardComponent } from "@shared/components/feature/patient-review-timeline/patient-review-visit-card/patient-review-visit-card.component";
import { FiltersComboComponent } from "../../wrapper/filters-combo/filters-combo.component";
import { StationFilterComboHelper } from "./station-filter-combo.helper";
import { IFiltersComboConfig } from "@shared/models/interfaces/computed/IFiltersCombo";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { HospitalHttpService } from "@shared/services/local-services/http/hospital-http.service";

@Component({
	selector: "app-patient-review-timeline",
	standalone: true,
	templateUrl: "./patient-review-timeline.component.html",
	styleUrls: ["./patient-review-timeline.component.scss"],
	imports: [
    CommonModule,
    InputCheckboxComponent,
    TranslocoModule,
    ButtonComponent,
    IconComponent,
    CardComponent,
    BlockEmptyComponent,
    IsEmptyPipe,
    LoaderComponent,
    LoaderContentComponent,
    PatientReviewVisitCardComponent,
    FiltersComboComponent
],
providers: [HospitalHttpService, HospitalWrapperService, StationFilterComboHelper]
})
export class PatientReviewTimelineComponent extends BaseComponent implements OnInit, OnChanges ,AfterViewInit {
	@Input({ required: true }) patientId: string;
	@Input({ required: true }) visitId: string;
	@Input() isViewOnly: boolean = false;
	@Input() ipdOnly : boolean = false;
	oldVisitList: VisitViewModel[];
	currentVisit: VisitViewModel;
	opdFilterSelected: boolean = false;
	ipdFilterSelected: boolean = false;
	visitOriginType: any[] = [];
	isLoading: boolean = false
	pageConfigV1: any = {
		q: {
			filters: {},
			searches: {},
			pageSize: DEFAULT_PAGE_SIZE
		},
		page: 1
	};

	@Output() selectedVisitId = new EventEmitter<string>();

	protected VisitTypeEnum = VisitTypeEnum;
  public filtersComboList: IFiltersComboConfig[] = [];
  public resetBtnFilter: any;

	constructor(
		private appointmentWrapperService: AppointmentWrapperService,
		private autocompleteService: AutocompleteService,
		private utilityService: UtilityService,
    private filterComboHelper:StationFilterComboHelper
	) {
		super();
	}

	ngOnInit(): void {
    this.filterComboHelper.fetchNurseStationId();
		this.getVisitType();
	}

  ngOnChanges(changes: SimpleChanges) {
    if(changes["patientId"] && !changes["patientId"].firstChange) {
      this.getPatientOldVisits();
    }
  }

  ngAfterViewInit() {
		setTimeout(() => {
			this.setComboFilterConfig();
		}, 750);
	}

	private getVisitType() {
		this.autocompleteService.getMasterType(MasterDataEnum.VISIT_ORIGIN).subscribe({
			next: response => {
				this.visitOriginType = response;
				this.getPatientOldVisits();
				this.onSelectOpd(true);
				this.onSelectIpd(true);
			}
		});
	}

	onSelectOpd(isSelected: boolean) {
		this.opdFilterSelected = isSelected;
		let opdOriginId = this.visitOriginType.find(origin => origin.value === this.VisitTypeEnum.OPD)?.id;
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
		this.getPatientOldVisits();
	}

	onSelectIpd(isSelected: boolean) {
		this.ipdFilterSelected = isSelected;
		let ipdOriginId = this.visitOriginType.find(origin => origin.value === this.VisitTypeEnum.IPD)?.id;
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
		this.getPatientOldVisits();
	}

	getPatientOldVisits() {
		if (!this.patientId) return;
		this.unsubscribeSubscriptionList();

		this.isLoading = true;
		this.pageConfigV1.sortField = "startDatetime";
		this.pageConfigV1.sortType = "desc";
		this.pageConfigV1.q.pageSize = 500;

		this.subscriptionList = this.appointmentWrapperService
			.getPatientVisit(this.patientId, this.pageConfigV1)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
				})
			)
			.subscribe({
				next: response => {
					this.oldVisitList = [];
					response.forEach(row => {
						if (this.isViewOnly) {
							this.oldVisitList.push(row);
						} else {
							if (row.visitIdUlid != this.visitId) {
								this.oldVisitList.push(row);
							} else {
								this.currentVisit = row;
							}
						}
					});
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	onLoadVisitTreatments(visitData: any) {
		this.visitId = visitData.visitIdUlid;
		this.selectedVisitId.emit(visitData);
	}

  public  setComboFilterConfig() {
    this.filtersComboList = [
      this.filterComboHelper.populateHospitalDepartment(),
    ];
	}

  private applyFilters(data: any): void {
    this.pageConfigV1.q.filters = {
        ...this.pageConfigV1.q.filters,
        ...data
    };

    this.getPatientOldVisits();
}

public handleComboFilters(data: any): void {
    const filters = {
      msoHospitalIdUlid: data.hospital,
      deptIdUlid: data.department,
      treatingNurseStationIdUlid: data.station
    };

    this.applyFilters(filters);
}


}
