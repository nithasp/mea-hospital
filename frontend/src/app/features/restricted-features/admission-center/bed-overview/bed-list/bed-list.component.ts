import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { BaseComponent } from '@shared/components/base/base.component';
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { DEFAULT_PAGE_SIZE } from '@shared/constants/utility';
import { IBedFilters } from '@shared/models/interfaces/filters/IBedFilters';
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { PageEvent } from '@angular/material/paginator';
import { Sort } from '@angular/material/sort';
import { ITableColumn } from '@ui/tables/generic-table/model/generic-table.model';
import { WardSetupBedViewModel } from '@shared/models/view/ward-setup-bed.view';
import { WardSetupWrapperService } from '@shared/services/local-services/wrapper/ward-setup-wrapper.service';
import { finalize } from 'rxjs';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import {
	formatLocalDateTime,
	formatTime,
	getDefaultErrorHandlerConfig,
} from "@shared/functions";
import { WardSetupWardViewModel } from '@shared/models/view/ward-setup-ward-view';
import { Router } from '@angular/router';

@Component({
  selector: 'app-bed-list',
  templateUrl: './bed-list.component.html',
  styleUrls: ['./bed-list.component.scss']
})
export class BedListComponent extends BaseComponent implements OnInit, AfterViewInit {
	public errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.BED_OVERVIEW);
  public pageConfig: IBedFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
    is_active:1
	};
  public columns: ITableColumn<WardSetupBedViewModel>[] = [];
  public bedList: WardSetupBedViewModel[] = [];
  public isLoading: boolean;
  public totalItems: number;
  public bedStatus: Map<string, string> = new Map(
		Object.entries({
			Vacant: "primary",
			Hold: "purple",
			Occupied: "danger",
			"Discharge Process": "cyan"
		})
	);
  wardDetail: WardSetupWardViewModel;
  wardName: string;

  constructor(
		private translocoService: TranslocoService,
		private wardSetupWrapperService: WardSetupWrapperService,
		private utilityService: UtilityService,
		private router: Router,
	) {
		super();
	}

  ngOnInit() {
    this.loadBedList();
    this.handleBedFiltersEvent();

    this.wardSetupWrapperService.selectedWardSubject$.pipe(this.pickUntil()).subscribe(res => {
      if(res.id) {
        this.pageConfig.page_no = 1;
        this.pageConfig.ward_ids = [res.id];
        this.wardName = res.name;
        this.loadBedList();
      }
    })
	}

  ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
		}, 750);
	}

  get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

  handleBedFiltersEvent() {
		this.wardSetupWrapperService.bedListFilterSubject$.pipe(this.pickUntil()).subscribe({
			next: response => {
        this.pageConfig.page_no = 1;
        if(this.pageConfig.status || response.status) {
          response.status = response.status ? response.status : this.pageConfig.status ? this.pageConfig.status : [];
        }
				this.pageConfig = response;
				this.loadBedList();
			}
		});
	}

  pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadBedList();
	}

	sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadBedList();
	}

  private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("room_number_column", {}, "admissionCenter"),
				valueFieldPath: ["room_info", "room_number"],
				fieldId: "room_no",
				sortable: true,
				width: "12%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("room_type", {}, "admissionCenter"),
				valueFieldPath: ["room_info", "room_type", "room_type"],
				fieldId: "room_type",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("bed_id", {}, "admissionCenter"),
				valueFieldPath: ["bed_id"],
				fieldId: "bed_id",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("bed_number_column", {}, "admissionCenter"),
				valueFieldPath: ["bed_no"],
				fieldId: "bed_no",
				class: "align-middle"
			},
			{
				columnLabel: this.translocoService.selectTranslate("bed_occupancy_status", {}, "admissionCenter"),
				valueFieldPath: ["bed_status", "name"],
				fieldId: "bed_occupancy_status",
				width: "10%",
				class: "align-middle"
			},
			{
				columnLabel: this.translocoService.selectTranslate("an", {}, "admissionCenter"),
				valueFieldPath: ["admission_info", "admission_ref"],
				fieldId: "admission_ref",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("patient_id/patient_name", {}, "admissionCenter"),
				valueFieldPath: null, 
				fieldId: "patient_id",
				sortable: true,
			  },
			  
			{
				columnLabel: this.translocoService.selectTranslate("admitted_date_time", {}, "admissionCenter"),
				valueFieldPath: ["admission_info", "start_date"],
				fieldId: "start_date",
				sortable: true,
        formatter(rowData, colDef) {
					return rowData.admission_info.start_date
						? `${formatLocalDateTime(rowData.admission_info.start_date, "DD-MM-YYYY")} ${formatTime(rowData.admission_info.start_time)}`
						: "-";
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "admissionCenter"),
				valueFieldPath: null,
				fieldId: "action",
				width: "100px",
				class: "align-middle",
				pinned: "right"
			}
		];
	}

  getWardData(wardId: number){
    this.wardSetupWrapperService
      .getWardsItemById(Number(wardId))
      .pipe(
        this.pickFirstOrUntil(),
        finalize(() => (this.isLoading = false))
      )
      .subscribe({
        next: response => {
          this.wardDetail = response;
        },
        error: err => {
          this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
        }
      });
  }

  public loadBedList() {
		this.isLoading = true;
		this.wardSetupWrapperService
			.getAllBedsList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {

					this.bedList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

  public onViewBedDetail(bedDetail: WardSetupBedViewModel) {
    this.router.navigateByUrl(`admission-center/bed-overview/view-bed/${bedDetail.id}`);
	}
}
