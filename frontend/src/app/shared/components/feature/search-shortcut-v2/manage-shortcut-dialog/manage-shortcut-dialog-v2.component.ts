import { Observable, Subject, of, timer } from "rxjs";
import { finalize, startWith, switchMap, tap } from "rxjs/operators";

import { CdkDrag, CdkDragDrop, CdkDragHandle, CdkDropList } from "@angular/cdk/drag-drop";
import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Inject, OnInit } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from "@angular/material/dialog";
import { TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { ButtonComponent } from "@ui/button/button.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IconComponent } from "@ui/icon/icon.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { SearchShortcutV2ViewModel } from "@shared/models/view/search-shortcut-v2.view";
import { SearchShortcutV2Service } from "../shared/search-shortcut-v2.service";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { FormGroup } from "@angular/forms";
import { deepClone } from "@shared/functions";

@Component({
	selector: "app-manage-shortcut-dialog-v2",
	standalone: true,
	imports: [
		CommonModule,
		DialogComponent,
		ButtonComponent,
		MatDialogModule,
		IconComponent,
		InputTextareaComponent,
		TranslocoModule,
		CdkDropList,
		CdkDrag,
		CdkDragHandle,
		InputTextComponent,
		LoaderContentComponent,
		BlockEmptyComponent
	],
	templateUrl: "./manage-shortcut-dialog-v2.component.html",
	styleUrls: ["./manage-shortcut-dialog-v2.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class ManageShortcutDialogV2Component extends BaseComponent implements OnInit {
	protected shortcutList$: Observable<SearchShortcutV2ViewModel[]> = timer(0).pipe(
		this.pickUntil(),
		switchMap(() => this._triggerSearch$),
		startWith(true),
		switchMap(() => {
			return this._searchShortcutV2Service.getList() ?? of([]);
		}),
		tap(res => {
			this.isEmpty = res.length < 1;
		})
	);
	protected addUpdateShortcut = false;
	protected isEditMode = false;
	protected editIndex: number = -1;
	protected isLoading = false;
	protected shortcutForm = this._searchShortcutV2Service.formCreate;
	protected isEmpty: boolean = true;

	private _triggerSearch$: Subject<void> = new Subject();

	constructor(
		private _utilityService: UtilityService,
		private _cdr: ChangeDetectorRef,
		private _searchShortcutV2Service: SearchShortcutV2Service,
		private _matDialogRef: MatDialogRef<ManageShortcutDialogV2Component, FormGroup<any>["value"]>,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			titleCreate: string | undefined;
			titleEdit: string | undefined;
      description: string | undefined;
			formContent: any;
		}
	) {
		super();
	}

	ngOnInit() {}

	protected noteItemDropped(event: CdkDragDrop<string[]>) {
		// moveItemInArray(this.shortcutList, event.previousIndex, event.currentIndex);
		// if (this.shortcutList.length > 1) {
		// 	this.updateShortcutPriority();
		// }
	}

	protected onEditShortcut(shortcut: SearchShortcutV2ViewModel, index: number) {
		this._setEditModeStatus(true, index);
		this.shortcutForm.patchValue(shortcut.formdGroup.value);
	}

	protected onDeleteShortcut(shortcut: SearchShortcutV2ViewModel, index: number) {
		this.isLoading = true;

		this._searchShortcutV2Service
			.delete(shortcut.id)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
					this._cdr.markForCheck();
				})
			)
			.subscribe({
				next: response => {
					this._triggerSearch$.next();
				}
			});
	}

	protected onSubmit(isApply: boolean = false) {
		if (this.shortcutForm.invalid) {
			this.shortcutForm.markAllAsTouched();
			this._utilityService.scrollToError();
			return;
		}

		this.isLoading = true;

		const obs$ = this.isEditMode
			? this._searchShortcutV2Service.update(this.shortcutForm.value.id!, this.shortcutForm.value)
			: this._searchShortcutV2Service.add(this.shortcutForm.value);

		obs$
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
					this._cdr.markForCheck();
				})
			)
			.subscribe({
				next: response => {
					if (isApply) {
						this._matDialogRef.close(deepClone(this.shortcutForm.value));
					} else {
						this._triggerSearch$.next();
					}

					this.onCancel();
				},
				error: err => {
					this._utilityService.displayErrorSnackbar(err.error.data);
				}
			});
	}

	protected onCancel() {
		this._setEditModeStatus(false);
		this.shortcutForm.reset();
	}

	private _setEditModeStatus(status: boolean, editIndex: number = -1) {
		this.editIndex = editIndex;
		this.isEditMode = status;
		this.addUpdateShortcut = status;
	}
}
