import { AfterViewInit, Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { FormControl } from "@angular/forms";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { ORAptType } from "@shared/enums/or-request.enum";
import { removeEmptyOrNullFromObject } from "@shared/functions/utility.functions";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { ICommonORFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import {
	IFilterAutoCompleteConfig,
	IFilterConfig,
	IFilterData,
	IFilterGroupDateConfig,
	IFilterGroupSelectSearchConfig
} from "@shared/models/interfaces/computed/IFilter";
import { ORRequestFilter } from "@shared/models/interfaces/filters/IOperationRequest";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { OpdHttpService } from "@shared/services/local-services/http/opd-http.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { ORPatientListWrapperService } from "@shared/services/local-services/wrapper/or-patient-list-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-patient-list-filter",
	templateUrl: "./patient-list-filter.component.html",
	styleUrls: ["./patient-list-filter.component.scss"]
})
export class PatientListFilterComponent extends BaseComponent implements OnInit, AfterViewInit {
	@Input() pageConfig: ORRequestFilter = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		or_request_status: ["pending", "canceled"]
	};

	@Output() handleFilterEvent: EventEmitter<ORRequestFilter> = new EventEmitter<ORRequestFilter>();

	public filterConfig: Array<IFilterConfig> = [];
	public sessionFilterData: IFilterData;
	public showActiveItems = new FormControl<boolean>(false);
	public listingTileEnum = ListingTileEnum;
	public resetBtnFilter = { value: false };
	public filterScheduledOptions: Array<AutoCompleteOption<IMasterData | null>> = [
		{ value: "OPD", data: null, id: "OPD" },
		{ value: "IPD", data: null, id: "IPD" },
		{ value: "Appointment OPD", data: null, id: "Appointment OPD" },
		{ value: "Appointment IPD", data: null, id: "Appointment IPD" }
	];
	private organizationID: string;
	public surgeonDropDownData: Array<AutoCompleteOption<IMasterData | null>> = [];
	public orRoomDropDownData: Array<AutoCompleteOption<IMasterData | null>> = [];
	public aptEnumData: Array<AutoCompleteOption<string>> = [];

	public filterPageConfig: ICommonORFiltersV2 = {
		sort_on: "id",
		search_in: "name",
		search_text: ""
	};
	public roomPageConfig: ICommonORFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		search_in: "room_name"
	};
	public surgeonFilterConfig: ICommonFilters = {
		q: {}
	};

	constructor(
		private translocoService: TranslocoService,
		private orPatientListWrapperService: ORPatientListWrapperService,
		private companyWrapperService: CompanyWrapperService,
		private opdHttpService: OpdHttpService,
		private sharedWrapperService: SharedWrapperService
	) {
		super();
	}

	ngOnInit(): void {
		this.getSurgeonFilterDropDown(this.surgeonFilterConfig);
		this.orRoomDropDown(this.roomPageConfig);
		this.getEnumData();

		this.companyWrapperService.getFirstCompanyDetails().pipe(this.pickFirstOrUntil()).subscribe({
			next: (data: any) => {
				if (!data?.idUlid) {
					return;
				}
				this.organizationID = data?.idUlid;
			}
		});
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setFilterConfig();
		}, TABLE_LOAD_DELAY);
	}

	public handleFilters(filterData: IFilterData) {
		this.handleFilterEvent.emit(this.formatFilterParams(filterData));
	}

	public pageFilterReset(filterData: any) {
		this.resetBtnFilter = { value: true };
		this.showActiveItems.setValue(null);
		const defaultKeys = {
			page_no: this.pageConfig.page_no,
			page_size: this.pageConfig.page_size,
			sort_as: this.pageConfig.sort_as,
			sort_on: this.pageConfig.sort_on,
			or_request_status: ["pending", "canceled"]
		};
		this.pageConfig = defaultKeys;

		this.handleFilterEvent.emit(this.pageConfig);
	}

	private formatFilterParams(filterData: IFilterData): ORRequestFilter {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();

		this.pageConfig.surgeon_uuid = filterData.autocompleteInput2 as string;

		this.pageConfig.room_id = filterData.autocompleteInput3 as number;

		const appointmentTypeArr = filterData.multipleCheckbox1 as string[];

		const opdTypes = ["OPD", "Appointment OPD"];
		const ipdTypes = ["IPD", "Appointment IPD"];

		const sameVisitTypes = ["OPD", "IPD"];
		const appointmentTypes = ["Appointment OPD", "Appointment IPD"];

		this.pageConfig.patient_type = [];
		this.pageConfig.or_request_type = [];

		if (opdTypes.some(row => appointmentTypeArr?.includes(row))) {
			this.pageConfig.patient_type.push("OPD");
		}

		if (ipdTypes.some(row => appointmentTypeArr?.includes(row))) {
			this.pageConfig.patient_type.push("IPD");
		}

		if (sameVisitTypes.some(row => appointmentTypeArr?.includes(row))) {
			this.pageConfig.or_request_type.push(ORAptType.SAME_VISIT);
		}

		if (appointmentTypes.some(row => appointmentTypeArr?.includes(row))) {
			this.pageConfig.or_request_type.push(ORAptType.APPOINTMENT);
		}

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
							id: "patient_id",
							displayValue$: this.translocoService.selectTranslate("patient_id", {}, "operation"),
							value: "patient_id"
						},
						{
							id: "patient_name",
							displayValue$: this.translocoService.selectTranslate("patient_name", {}, "operation"),
							value: "patient_name"
						},
						{
							id: "visit_no",
							displayValue$: this.translocoService.selectTranslate("VN/AN", {}, "operation"),
							value: "visit_no"
						},
						{
							id: "surgeon_name",
							displayValue$: this.translocoService.selectTranslate("surgeon_name", {}, "operation"),
							value: "surgeon_name"
						},
						{
							id: "operation",
							displayValue$: this.translocoService.selectTranslate("operation_name", {}, "operation"),
							value: "operation"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			},

			{
				name: FilterEnum.MULTIPLE_CHECKBOX1,
				type: "autocomplete",
				config: {
					items: this.filterScheduledOptions,
					placeholder$: this.translocoService.selectTranslate("", {}, "operation"),
					headerText$: this.translocoService.selectTranslate("type", {}, "operation"),
					multiple: true,
					isAsyncData: false,
					searchable: false,
					isPaginatedData: false,
					changeType: "submit"
				} as IFilterGroupDateConfig | any
			},
			{
				name: FilterEnum.AUTOCOMPLETE_INPUT2,
				type: "autocomplete",
				config: {
					options: this.surgeonDropDownData,
					placeholder$: this.translocoService.selectTranslate("", {}, "operation"),
					headerText$: this.translocoService.selectTranslate("surgeon", {}, "operation"),
					multiple: false,
					isAsyncData: false,
					searchable: false,
					isPaginatedData: false,
					changeType: "submit"
				} as IFilterAutoCompleteConfig
			},
			{
				name: FilterEnum.AUTOCOMPLETE_INPUT3,
				type: "autocomplete",
				config: {
					options: this.orRoomDropDownData,
					placeholder$: this.translocoService.selectTranslate("", {}, "operation"),
					headerText$: this.translocoService.selectTranslate("or_room", {}, "operation"),
					multiple: false,
					isAsyncData: false,
					searchable: false,
					isPaginatedData: false,
					changeType: "submit"
				} as IFilterAutoCompleteConfig
			}
		];
	}

	public orRoomDropDown = (pageConfig: ICommonORFiltersV2) => {
		this.orPatientListWrapperService
			.getORRoomList(pageConfig)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (res: any) => {
					this.orRoomDropDownData = res?.content ?? [];
					this.setFilterConfig();
				},
				error: (err: any) => {
					console.error("Error fetching departments:", err);
				}
			});
	};

	public getSurgeonFilterDropDown(surgeonFilterConfig: ICommonFilters) {
		this.opdHttpService
			.getAllDoctors(this.organizationID, surgeonFilterConfig)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (res: any) => {
					this.surgeonDropDownData = res?.items
						? res.items.map((item: any) => ({
								id: item.idUlid,
								value: item.fullNameWithInitial,
								thaiValue: item.fullNameWithInitialTH,
								data: item
						  }))
						: [];
					this.setFilterConfig();
				},
				error: (err: any) => {
					console.error("Error fetching departments:", err);
				}
			});
	}

	private getEnumData() {
		this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.OR_REQUEST_APT_TYPE }).pipe(this.pickFirstOrUntil()).subscribe({
			next: res => {
				this.aptEnumData = res ?? [];
			}
		});
	}
}
