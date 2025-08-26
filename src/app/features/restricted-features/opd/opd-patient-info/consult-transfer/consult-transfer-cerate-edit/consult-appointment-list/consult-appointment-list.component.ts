import { Observable, of } from "rxjs";

import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { removeEmptyOrNullFromObject } from "@shared/functions/utility.functions";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

export interface Appointment {
	created_at: string;
	apt_id: string;
	hospital_clinic: string;
	department_station: string;
	modality: string;
	doctor: string;
	schedule_by: string;
	note: string;
	status: string;
}

@Component({
  selector: 'app-consult-appointment-list',
  templateUrl: './consult-appointment-list.component.html',
  styleUrls: ['./consult-appointment-list.component.scss']
})
export class ConsultAppointmentListComponent extends BaseComponent implements OnInit, AfterViewInit {
  @ViewChild("viewActionTemplate") viewActionTemplate!: TemplateRef<any>;
	AppointmentItemList: Appointment[] = [
		{
			created_at: "15-07-23 10:30",
			apt_id: "APT0322351 / New Visit",
			hospital_clinic: "Hospital 1",
			department_station: "Cardiology",
			modality: "-",
			doctor: "Dr. Hanna C.",
			schedule_by: "Miss Nurs...",
			note: "View",
			status: "Scheduled"
		},
    {
			created_at: "15-07-23 10:30",
			apt_id: "APT03223444 / New Visit",
			hospital_clinic: "Hospital 2",
			department_station: "Cardiology",
			modality: "-",
			doctor: "Dr. Anna C.",
			schedule_by: "Miss Nurs...",
			note: "View",
			status: "Scheduled"
		}
	];

	public isLoading = true;
	public pageConfig: any = {
		page: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public totalItems: number = 0;

	public sessionFilterData: IFilterData;
	public isFilterEmpty: boolean = true;
	public listingTileEnum = ListingTileEnum;

	get pageNumber(): number {
		return (this.pageConfig.page as number) || 1;
	}
	public filterConfig: Array<IFilterConfig> = [];
	public columns: ITableColumn<any>[] = [];

	constructor(
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private router: Router
	) {
		super();
	}

	ngOnInit(): void {
		this.setFilterConfig();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.loadItemList();
		}, TABLE_LOAD_DELAY);
	}

	public handleFilters(filterData: IFilterData) {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this.loadItemList();
	}

	// mockup
	getAppointments(): Observable<Appointment[]> {
		return of(this.AppointmentItemList);
	}
	loadItemList() {
		this.isLoading = true;
		this.getAppointments().subscribe(
			data => {
				this.AppointmentItemList = data;
				this.isLoading = false;
			},
			error => {
				console.error(error);
				this.isLoading = false;
			}
		);
	}
	// mockup

	private formatFilterParams(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
		return removeEmptyOrNullFromObject(this.pageConfig);
	}

	private setFilterConfig() {
		this.filterConfig = [
			{
				name: FilterEnum.GROUP_SELECT_SEARCH1,
				type: "group_select_search",
				config: {
					inputType: "text",
					isMultiple: true,
					hasPlaceholder: true,
					showCheckbox: true,
					items: [
						{
							id: "apt_id",
							displayValue$: this.translocoService.selectTranslate("Apt ID / Apt Type", {}, "opd"),
							value: "apt_id ID"
						},
						{
							id: "doctor",
							displayValue$: this.translocoService.selectTranslate("Doctor", {}, "opd"),
							value: "doctor"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
	}
	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("Date & Time :", {}, "opd"),
				// @ts-ignore
				valueFieldPath: ["created_at"],
				fieldId: "created_at",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Apt ID / Apt Type", {}, "opd"),
				valueFieldPath: ["apt_id"],
				fieldId: "apt_id",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Hospital/Clinic", {}, "opd"),
				valueFieldPath: ["hospital_clinic"],
				fieldId: "hospital_clinic",
				class: "align-middle"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Department/Station", {}, "opd"),
				valueFieldPath: ["department_station"],
				fieldId: "department_station"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Modality", {}, "opd"),
				// @ts-ignore
				valueFieldPath: ["modality"],
				fieldId: "modality"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Doctor", {}, "opd"),
				valueFieldPath: ["doctor"],
				fieldId: "doctor",
				class: "align-middle"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Schedule By", {}, "opd"),
				valueFieldPath: ["schedule_by"],
				fieldId: "schedule_by"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Note", {}, "opd"),
				// @ts-ignore
				valueFieldPath: ["note"],
				fieldId: "note",

				class: "align-middle"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Status", {}, "opd"),
				valueFieldPath: ["status"],
				fieldId: "status"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Action", {}, "opd"),
				valueFieldPath: null,
				fieldId: "action",
				width: "80px",
				class: "align-middle",
				pinned: "right"
			}
		];
	}
	sortChanged($event: Sort) {
		throw new Error("Method not implemented.");
	}
	pageChanged($event: PageEvent) {
		throw new Error("Method not implemented.");
	}
}
