import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT } from "@shared/constants/date-time";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { ScrollTypeEnum } from "@shared/enums/scroll-type.enum";
import { getCurrentLocalDateTime, getEndOfYear, isAfter, isBefore, isSame } from "@shared/functions";
import { IScheduleMasterFilters } from "@shared/models/interfaces/filters/IScheduleMasterStaffFilters";
import { ScheduleMasterScheduleViewModel } from "@shared/models/view/schedule-master-schedule.view";
import { FormatDateTimePipe } from "@shared/pipes/format-date-time.pipe";
import { ScheduleMasterWrapperService } from "@shared/services/local-services/wrapper/schedule-master-wrapper.service";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { InputTimeComponent } from "@ui/controls/input-time/input-time.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { finalize } from "rxjs";

@Component({
	standalone: true,
	selector: "app-schedule-list",
	templateUrl: "./schedule-list.component.html",
	styleUrls: ["./schedule-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "scheduleMaster" }],
	imports: [
		CommonModule,
		DrawerComponent,
		ChipSetComponent,
		InputSlideToggleComponent,
		InputRadioComponent,
		InputTimeComponent,
		InputDateComponent,
		ButtonComponent,
		IconComponent,
		InputTextComponent,
		SelectComponent,
		CardInnerComponent,
		InputTextareaComponent,
		TranslocoModule,
		ChipSetComponent,
		BlockEmptyComponent,
		LoaderContentComponent,
		FormatDateTimePipe
	]
})
export class ScheduleListComponent extends BaseComponent implements OnInit {
	@ViewChild("drawerScheduleListComponent") drawerScheduleListComponent: DrawerComponent;

	@Input() staffType: string;
	@Output() onRouteToView: EventEmitter<any> = new EventEmitter<any>();

	public staffUlId: string;
	public stationUlId: string;
	public isLoading = false;
	public pageConfig: IScheduleMasterFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		sort_on: "schedule_start_date",
		sort_as: "asc"
	};
	public currentScheduleList: ScheduleMasterScheduleViewModel[] = [];
	public futureScheduleList: ScheduleMasterScheduleViewModel[] = [];
  public pastScheduleList: ScheduleMasterScheduleViewModel[] = [];
	public totalItems: number = 0;
	public totalPages: number = 0;
	public scrollEnum = ScrollTypeEnum;

	constructor(private scheduleMasterWrapperService: ScheduleMasterWrapperService) {
		super();
	}

	ngOnInit(): void {}

	public initComponent() {
		this.pageConfig = {
			page_no: 1,
			page_size: DEFAULT_PAGE_SIZE,
			sort_on: "schedule_start_date",
			sort_as: "asc"
		};

		this.loadScheduleList();
	}

	public toggleDrawer() {
		this.drawerScheduleListComponent.toggle();
	}

	public loadScheduleList() {
		this.isLoading = true;

		const currentDate = getCurrentLocalDateTime(DATE_PAYLOAD_FORMAT).toString();

		// this.pageConfig.date_range = {
		// 	type: "range",
		// 	date_from: currentDate,
		// 	date_to: getEndOfYear(getCurrentLocalDateTime(), "DD-MM-YYYY")
		// };

		if (this.staffUlId) {
			this.pageConfig.doctor_uuid = this.staffUlId;
		} else {
			this.pageConfig.station_uuid = this.stationUlId;
		}

		let apiObs$ = this.scheduleMasterWrapperService.getAllStaffScheduleMaster(this.pageConfig);

		if (this.stationUlId) {
			apiObs$ = this.scheduleMasterWrapperService.getAllStationScheduleMaster(this.pageConfig);
		}

		apiObs$
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					this.currentScheduleList = [];
					this.futureScheduleList = [];
          this.pastScheduleList = [];
					const results = res.content ?? [];
					results.forEach(each => {
						if (each?.scheduler_name && each.scheduler_name != "") {
							if (isAfter(currentDate, each?.formatted_start_date!) &&  !isSame(currentDate, each?.formatted_start_date!) ) {
								this.futureScheduleList.push(each);
							}else if(isBefore(currentDate, each?.formatted_end_date!) && !isSame(currentDate, each?.formatted_end_date!)){
                this.pastScheduleList.push(each);
              }
              else {
								this.currentScheduleList.push(each);
							}
						}
					});
					this.totalItems = res.total_elements ?? 0;
					this.totalPages = res.total_pages ?? 0;
				}
			});
	}

	public routeToScheduleDetail(data: ScheduleMasterScheduleViewModel) {
		this.onRouteToView.emit({ data, staffType: this.staffType });
	}

	public goToFirstPage() {
		this.pageConfig.page_no = 1;
		this.loadScheduleList();
	}

	public nextPage(): void {
		if (Number(this.pageConfig.page_no) < this.totalPages) {
			this.pageConfig.page_no = Number(this.pageConfig.page_no) + 1;
			this.loadScheduleList();
		}
	}

	public previousPage(): void {
		if (Number(this.pageConfig.page_no) > 1) {
			this.pageConfig.page_no = Number(this.pageConfig.page_no) - 1;
			this.loadScheduleList();
		}
	}

	public goToLastPage() {
		this.pageConfig.page_no = this.totalPages;
		this.loadScheduleList();
	}

	public get isFirstPage() {
		return Number(this.pageConfig.page_no) <= 1;
	}

	public get isLastPage() {
		return this.pageConfig.page_no === this.totalPages;
	}

	public get paginationDisplay(): string {
		if (this.totalPages === 0) {
			return "0 / 0";
		}
		return `${this.pageConfig.page_no} / ${this.totalPages}`;
	}
}
