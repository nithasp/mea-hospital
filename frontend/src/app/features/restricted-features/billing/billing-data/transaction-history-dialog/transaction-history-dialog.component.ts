import { CommonModule } from "@angular/common";
import {
	AfterViewInit,
	ChangeDetectionStrategy,
	Component,
	Inject,
	OnInit,
	signal,
	WritableSignal
} from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { ButtonComponent } from "@ui/button/button.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IconComponent } from "@ui/icon/icon.component";
import { TransactionHistoryDialogHelper } from "./transaction-history-dialog.helper";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { BillingDataWrapperService } from "@shared/services/local-services/wrapper/billing-data-wrapper.service";
import { finalize, startWith, Subject, switchMap, tap } from "rxjs";
import { IBillingDataTransactionHistoryViewModel } from "@shared/models/view/billing-data-transaction-history.view";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { getDefaultErrorHandlerConfig } from "@shared/functions";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { TableBaseComponent } from "@ui/tables/table-base/table-base.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { PopoverModule } from "@ui/popover/popover.module";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { OutstandingStatusEnum } from "@shared/enums/outstanding-status.enum";

@Component({
	selector: "app-transaction-history-dialog",
	templateUrl: "./transaction-history-dialog.component.html",
	styleUrls: ["./transaction-history-dialog.component.scss"],
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		DialogComponent,
		ButtonComponent,
		IconComponent,
		ErrorHandlerComponent,
		TableBaseComponent,
		ChipSetComponent,
		LoaderContentComponent,
		IsEmptyPipe,
		PopoverModule
	],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "billing" }, TransactionHistoryDialogHelper],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class TransactionHistoryDialogComponent extends BaseComponent implements OnInit, AfterViewInit {
	protected columns: WritableSignal<Array<ITableColumn<IBillingDataTransactionHistoryViewModel>>> = signal([]);
	protected transactionHistoryList: WritableSignal<Array<IBillingDataTransactionHistoryViewModel>> = signal([]);
	protected isLoading: WritableSignal<boolean> = signal(true);
	protected totalItems: WritableSignal<number> = signal(0);

	protected readonly errorHandlerConfig = getDefaultErrorHandlerConfig(
		ErrorHandlerEnum.BILLING_TRANSACTION_HISTORY_LIST
	);
	protected readonly OutstandingStatusEnum = OutstandingStatusEnum;

	private _pageConfig: ICommonFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	private _triggerSearch$: Subject<void> = new Subject();

	constructor(
		@Inject(MAT_DIALOG_DATA) private _visitId: string,
		private _matDialogRef: MatDialogRef<TransactionHistoryDialogComponent>,
		private _transactionHistoryDialogHelper: TransactionHistoryDialogHelper,
		private _bilingDataWrapperService: BillingDataWrapperService,
		private _utilityService: UtilityService
	) {
		super();

		this._subscribeTransactionHistoryList();
	}

	ngOnInit() {}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this._setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	protected openBilPaymentPage(data: IBillingDataTransactionHistoryViewModel): void {
		this._matDialogRef.close(data);
	}

	protected onPageReload(): void {
		this._triggerSearch$.next();
	}

	private _setTableConfig(): void {
		this.columns.set(this._transactionHistoryDialogHelper.getTableColumnHeaders());
	}

	private _subscribeTransactionHistoryList(): void {
		this._triggerSearch$
			.pipe(
				startWith(true),
				tap(() => {
					this.isLoading.set(true);
				}),
				switchMap(() =>
					this._bilingDataWrapperService.getTransactionHistory(this._visitId, this._pageConfig).pipe(
						finalize(() => {
							this.isLoading.set(false);
						})
					)
				),
				this.pickUntil()
			)
			.subscribe({
				next: response => {
					this.transactionHistoryList.set(response);
					this.totalItems.set(response.length);
				},
				error: err => {
					return this._utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}
}
