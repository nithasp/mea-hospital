import { CommonModule } from "@angular/common";
import { AfterViewInit, ChangeDetectionStrategy, ChangeDetectorRef, Component, Inject, OnInit } from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { IBillingItemForm } from "@shared/models/forms/opd-billing-prepare-bill.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { ButtonComponent } from "@ui/button/button.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { FlagComponent } from "@ui/flag/flag.component";
import { IconComponent } from "@ui/icon/icon.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { PendingOrdersDialogInput } from "./pending-orders-dialog-input";
import { PendingOrdersDialogHelper } from "./pending-orders-dialog.helper";

@Component({
	selector: "app-pending-orders-dialog",
	templateUrl: "./pending-orders-dialog.component.html",
	styleUrls: ["./pending-orders-dialog.component.scss"],
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		DialogComponent,
		ButtonComponent,
		FlagComponent,
		InputCheckboxComponent,
		IconComponent,
		GenericTableModule
	],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "billing" }, PendingOrdersDialogHelper],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class PendingOrdersDialogComponent extends BaseComponent implements OnInit, AfterViewInit {
	protected confirmControl: FormControl<boolean | null> = new FormControl(false);
	protected columns: Array<ITableColumn<FormGroup<IBillingItemForm>["value"]>> = [];

	private _pageConfig: ICommonFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

	constructor(
		@Inject(MAT_DIALOG_DATA) protected data: PendingOrdersDialogInput,
		private _matDialogRef: MatDialogRef<PendingOrdersDialogComponent, boolean | undefined>,
		private _pendingOrdersDialogHelper: PendingOrdersDialogHelper,
		private _cdr: ChangeDetectorRef
	) {
		super();
	}

	ngOnInit() {}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this._setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	protected onClose(value?: boolean): void {
		this._matDialogRef.close(value);
	}

	private _setTableConfig(): void {
		this.columns = this._pendingOrdersDialogHelper.getTableColumnHeaders();
		this._cdr.markForCheck();
	}
}
