import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FilterEnum } from '@shared/enums/filter.enum';
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from '@shared/models/interfaces/computed/IFilter';
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from '@shared/components/base/base.component';
import { ActivatedRoute } from '@angular/router';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { MatDialog } from '@angular/material/dialog';
import { CorpPharmacyItemWrapperService } from '@shared/services/local-services/wrapper/corp-pharmacy-item-wrapper.service';
import { IPharmacyAuthorizedUserFilter } from '@shared/models/interfaces/filters/ICorpPharmacyItem ';
import { DEFAULT_PAGE_SIZE, MAX_MODAL_WIDTH, TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { hasFilterDataInSessionStorage } from '@shared/functions/filter.functions';
import { ListingTileEnum } from '@shared/enums/listing-tile.enum';
import { ITableColumn } from '@ui/tables/generic-table/model/generic-table.model';
import { CorpPharmacyItemAuthorizedPatientViewModel } from '@shared/models/view/corp-pharmacy-item-authorized-patient.view';
import { finalize } from 'rxjs';
import { FormControl } from '@angular/forms';
import { PharmacyAuthorizedPatientAddComponent } from '../pharmacy-authorized-patient-add/pharmacy-authorized-patient-add.component';
import { PageEvent } from '@angular/material/paginator';
import {
	formatChipset,
	getDefaultErrorHandlerConfig,
	removeEmptyOrNullFromObject
} from "@shared/functions/utility.functions";

@Component({
  selector: 'app-pharmacy-authorized-patient-list',
  templateUrl: './pharmacy-authorized-patient-list.component.html',
  styleUrls: ['./pharmacy-authorized-patient-list.component.scss'],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpPharmacyCatalog" }]
})
export class PharmacyAuthorizedPatientListComponent extends BaseComponent implements OnInit, AfterViewInit {

	@ViewChild("actionTemplate") actionTemplate!: TemplateRef<any>;

	public filterConfig: Array<IFilterConfig> = [];
  public pharmacyId: number;
	public itemPermissionId: number;
	public isLoading = true;
	public listingTileEnum = ListingTileEnum;
	public sessionFilterData: IFilterData;
	public columns: ITableColumn<CorpPharmacyItemAuthorizedPatientViewModel>[] = [];
	public patientList: CorpPharmacyItemAuthorizedPatientViewModel[] = [];
	public totalItems: number = 0;
	public isFilterEmpty: boolean = true;
  public resetBtnFilter = { value: false };
	public showActiveItems = new FormControl<boolean>(false);
  public pageConfig: IPharmacyAuthorizedUserFilter = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
    permission_control_id: 0
	};

  constructor(
		private route: ActivatedRoute,
		private translocoService: TranslocoService,
		private pharmacyItemWrapperService: CorpPharmacyItemWrapperService,
		private utilityService: UtilityService,
		private matDialog: MatDialog,
	) {
		super();
	}

  get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

  ngOnInit() {
		this.route.params.pipe(this.pickUntil()).subscribe((params: any) => {
			if (params.id && params.id != "add-item") this.pharmacyId = params.id;
			if (params.permissionId && params.permissionId != "add-item") this.itemPermissionId = params.permissionId;
		});
		this.setDefaultPageV2(this.pageConfig);
		this.setFilterConfig();
		this.checkForPreviousFilters();
	}

  ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.loadAuthorizedPatientList();
		}, TABLE_LOAD_DELAY);
	}

  public checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(
			this.listingTileEnum.CORPORATE_MANAGEMENT_PHARMACY_AUTHORIZED_USER
		);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.loadAuthorizedPatientList();
		}
	}

  private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("patient_id", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["patient_id"],
				fieldId: "patient_id",
				width: "20%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("patient_name", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["patient_full_name"],
				fieldId: "patient_full_name",
				width: "70%",
				show: true,
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("start_date", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["start_date"],
				fieldId: "start_date",
				width: "10%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "corpPharmacyCatalog"),
				valueFieldPath: null,
				fieldId: "action",
				cellTemplate: this.actionTemplate,
				fixed: true,
				show: true,
				disabled: true
			}
		];
	}

  public setFilterConfig() {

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
							displayValue$: this.translocoService.selectTranslate("patient_id", {}, "corpPharmacyCatalog"),
							value: "patient_id"
						},
						{
							id: "patient_full_name",
							displayValue$: this.translocoService.selectTranslate("patient_name", {}, "corpPharmacyCatalog"),
							value: "patient_full_name"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
	}

  pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadAuthorizedPatientList();
	}

  public pageFilterReset(filterData: IFilterData) {
		this.resetBtnFilter = { value: true };
		this.showActiveItems.setValue(null);
		const defaultKeys = {
			page_no: this.pageConfig.page_no,
			page_size: this.pageConfig.page_size,
			sort_as: this.pageConfig.sort_as,
			sort_on: this.pageConfig.sort_on
		};
		this.pageConfig = defaultKeys;
	}

  public handleFilters(filterData: IFilterData) {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this.loadAuthorizedPatientList();
	}

  private formatFilterParams(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
		return removeEmptyOrNullFromObject(this.pageConfig);
	}

  public loadAuthorizedPatientList() {
	this.pageConfig.permission_control_id = this.itemPermissionId;
		this.pharmacyItemWrapperService
			.getAuthorizedPatientList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.patientList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

  openAuthorizedPatientModal() {
		const dialogRef = this.matDialog.open(PharmacyAuthorizedPatientAddComponent, {
			autoFocus: false,
			width: MAX_MODAL_WIDTH,
			data: {
				permissionId: this.itemPermissionId
			},
			disableClose: true
		});

		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: data => {
					this.loadAuthorizedPatientList();
				}
			});
	}

  public onRemovePatient(type: CorpPharmacyItemAuthorizedPatientViewModel) {
		this.pharmacyItemWrapperService.removePharmacyItemPatient(type.id).pipe(this.pickFirstOrUntil()).subscribe({
			next: res => {
				const successMessage = this.translocoService.translate(
					"patient_removed_successfully",
					{},
					"corpPharmacyCatalog"
				);
				this.utilityService.showSnackBarCloseLabel(successMessage);
				this.loadAuthorizedPatientList();
			},
			error: err => {
				this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
			}
		});
	}
}
