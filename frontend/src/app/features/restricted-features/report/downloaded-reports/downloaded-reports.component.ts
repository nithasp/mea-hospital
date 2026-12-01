import { catchError, finalize, of, startWith, Subject, switchMap, tap } from "rxjs";
import saveAs from "file-saver";

import {
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	ElementRef,
	TemplateRef,
	ViewChild
} from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH_XL, TABLE_LOAD_DELAY, XLSX_MIME_TYPE } from "@shared/constants/utility";
import { DownloadedReportEnum } from "@shared/enums/downloaded-report.enum";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { getDefaultErrorHandlerConfig } from "@shared/functions";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IReportDownloadedReportView } from "@shared/models/view/report-downloaded-report.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { ReportWrapperService } from "@shared/services/local-services/wrapper/report-wrapper.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

import { DownloadViewConditionComponent } from "./download-view-condition/download-view-condition.component";
import { DownloadedReportHelper } from "./downloaded-report.helper";

@Component({
	selector: "app-downloaded-reports",
	templateUrl: "./downloaded-reports.component.html",
	styleUrls: ["./downloaded-reports.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "report" }, DownloadedReportHelper],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class DownloadedReportsComponent extends BaseComponent {
	@ViewChild("statusTemplate") private _statusTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("actionTemplate") private _actionTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("conditionTemplate") private _conditionTemplate: TemplateRef<ElementRef<HTMLElement>>;

	public downloadedReportsList: Array<any>;
	public columns: Array<any> = [];
	public totalItems: number = 0;
	public isLoading: boolean = true;
	public isRegenerateLoading: boolean = false;

	private _triggerSearch$: Subject<void> = new Subject();
	private _pageConfig: ICommonFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		sort_as: "desc",
		sort_on: "updated_at"
	};

	public errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.REPORT_DOWNLOADED_REPORT_LIST);
	public statusColor: Map<string, StatusEnum> = new Map(
		Object.entries({
			[DownloadedReportEnum.READY]: StatusEnum.success,
			[DownloadedReportEnum.IN_PROGRESS]: StatusEnum.yellow,
			[DownloadedReportEnum.PENDING]: StatusEnum.neutral,
			[DownloadedReportEnum.EXPIRED]: StatusEnum.error,
			[DownloadedReportEnum.FAILED]: StatusEnum.red
		})
	);
	public DownloadedReportEnum = DownloadedReportEnum;
	public intervalID: any;

	constructor(
		private _translocoService: TranslocoService,
		private _utilityService: UtilityService,
		private _cdr: ChangeDetectorRef,
		private _downloadedReportHelper: DownloadedReportHelper,
		private _reportWrapperService: ReportWrapperService,
		private _authenticationService: AuthenticationService,
		private _sharedWrapperService: SharedWrapperService,
		private _matDialog: MatDialog
	) {
		super();
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this._setTableConfig();
			this._subscribeAppointmentScheduledList();
		}, TABLE_LOAD_DELAY);
	}

	get pageNumber(): number {
		return (this._pageConfig.page_no as number) || 1;
	}

	public onPageReload(): void {
		this._triggerSearch$.next();
	}

	public pageChanged(data: PageEvent): void {
		this.setFilterPageV2(this._pageConfig, data);
		this._triggerSearch$.next();
	}

	public onDownloadReport(data: IReportDownloadedReportView): void {
		this._sharedWrapperService
			.downloadBucketFile(XLSX_MIME_TYPE, `reports/report_bucket/${data.bucketId}/download`)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					const successMsg = this._translocoService.translate("your_download_is_ready", {}, "report");
					this._utilityService.showSnackBarCloseLabel(successMsg);
					const blob = new Blob([res], { type: XLSX_MIME_TYPE });
					saveAs(blob, `${data.reportName} ${data.createdAt?.slice(0, 10)}`);
				},
				error: err => this._utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public onFiltersReset(): void {
		this._triggerSearch$.next();
	}

	private _setTableConfig(): void {
		this.columns = this._downloadedReportHelper.getTableColumnHeaders(
			this._statusTemplate,
			this._actionTemplate,
			this._conditionTemplate
		);
	}

	private _subscribeAppointmentScheduledList(): void {
		this._triggerSearch$
			.pipe(
				this.pickUntil(),
				startWith(true),
				tap(() => {
					this.isLoading = true;
				}),
				switchMap(() => {
					const userUuid = this._authenticationService.currentUser.idUlid;

					return this._reportWrapperService.getDownloadedReports(userUuid, this._pageConfig).pipe(
						this.pickFirstOrUntil(),
						catchError(err => {
							if (err.error?.data) {
								this._utilityService.displayErrorSnackbarWithMessage(err.error?.data);
							}

							return of({
								content: [],
								total_elements: 0
							});
						}),
						finalize(() => {
							this.isLoading = false;
							this._cdr.markForCheck();
						})
					);
				})
			)
			.subscribe({
				next: response => {
					this.downloadedReportsList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
				}
			});

		this.intervalID = setInterval(() => {
			this._triggerSearch$.next();
		}, 60000);
	}

	override ngOnDestroy(): void {
		super.ngOnDestroy();

		clearInterval(this.intervalID);
	}

	public openViewCondition(data: any) {
		const dialogRef = this._matDialog.open(DownloadViewConditionComponent, {
			width: DIALOG_WIDTH_XL,
			autoFocus: false,
			data: { data }
		});

		dialogRef.componentInstance.downloadReport.subscribe((data: any) => {
			this.onDownloadReport(data);
		});

		dialogRef.afterClosed().subscribe(result => {
			if (result) {
				// action
			}
		});
	}

	regenerateReport(reportId: number): void {
		this.isRegenerateLoading = true;
		this._reportWrapperService
			.regenerateReport(reportId)
			.pipe(
				this.pickUntil(),
				finalize(() => {
					this.isRegenerateLoading = false;
					this._cdr.markForCheck();
				})
			)
			.subscribe({
				next: data => {
					const message = this._translocoService.translate("report_regenerated_successfully", {}, "report");
					this._utilityService.showSnackBarCloseLabel(message);
				},
				error: error => {
					this._utilityService.displayErrorSnackbarWithMessage(error.data);
				}
			});
	}
}
