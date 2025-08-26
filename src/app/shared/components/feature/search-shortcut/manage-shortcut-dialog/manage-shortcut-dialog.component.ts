import { noop } from "rxjs";
import { finalize } from "rxjs/operators";

import { CdkDrag, CdkDragDrop, CdkDragHandle, CdkDropList, moveItemInArray } from "@angular/cdk/drag-drop";
import { CommonModule } from "@angular/common";
import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogModule } from "@angular/material/dialog";
import { TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ShortcutForm, ShortcutModel } from "@shared/models/forms/shortcut.form";
import { ShortcutPayload, ShortcutPriorityPayload } from "@shared/models/payload/shortcut.payload";
import { SearchShortcutViewModel } from "@shared/models/view/search-shortcut.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { ShortcutHttpService } from "@shared/services/local-services/http/shortcut-http.service";
import { ShortcutWrapperService } from "@shared/services/local-services/wrapper/shortcut-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IconComponent } from "@ui/icon/icon.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";

@Component({
	selector: "app-manage-shortcut-dialog",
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
    InputTextComponent
	],
	templateUrl: "./manage-shortcut-dialog.component.html",
	styleUrls: ["./manage-shortcut-dialog.component.scss"],
	providers: [ShortcutWrapperService, ShortcutHttpService]
})
export class ManageShortcutDialogComponent extends BaseComponent implements OnInit {
	shortcutList: SearchShortcutViewModel[] = [];
	addUpdateShortcut = false;
	isEditMode = false;
	editIndex = -1;
	isLoading = false;
	shortcutForm: FormGroup<ShortcutForm>;

	constructor(
		private utilityService: UtilityService,
		private formBuilder: FormBuilder,
		private shortcutWrapperService: ShortcutWrapperService,
		@Inject(MAT_DIALOG_DATA)
		public data: { title: string; shortcutEnumId: number; shortcutList: SearchShortcutViewModel[] }
	) {
		super();
	}

	ngOnInit() {
		this.initForm();
		this.shortcutList = this.data?.shortcutList || [];
	}

	initForm() {
		this.shortcutForm = this.formBuilder.group(new ShortcutForm());
	}

	noteItemDropped(event: CdkDragDrop<string[]>) {
		moveItemInArray(this.shortcutList, event.previousIndex, event.currentIndex);
		if (this.shortcutList.length > 1) {
			this.updateShortcutPriority();
		}
	}

	onEditShortcut(shortcut: SearchShortcutViewModel, index: number) {
		this.setEditModeStatus(true, index);
		this.shortcutForm.patchValue(shortcut);
	}

	onDeleteShortcut(shortcut: SearchShortcutViewModel, index: number) {
		this.shortcutWrapperService
			.deleteShortcut(shortcut.idInt as number)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (response) {
						this.shortcutList.splice(index, 1);
						this.updatePriorityIndex();
					}
				}
			});
	}

	getLastShortcutPriority(): number {
		return this.shortcutList.length ? (this.shortcutList.at(-1)?.priority as number) + 1 : 1;
	}

	onSubmit() {
		if (!this.data.shortcutEnumId || !this.shortcutForm.value.title) {
			return;
		}
		const payload = ShortcutPayload.mapShortcutFormModel(this.shortcutForm.value as ShortcutModel);
		if (!this.isEditMode) {
			payload.priority = this.getLastShortcutPriority();
		}
		payload.shortcutFunctionality = this.data.shortcutEnumId;
		this.isLoading = true;
		this.shortcutWrapperService
			.addShortCut(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					if (this.isEditMode) {
						this.shortcutList[this.editIndex] = response as SearchShortcutViewModel;
					} else {
						this.shortcutList.push(response as SearchShortcutViewModel);
					}
					this.addUpdateShortcut = false;
					this.updatePriorityIndex();
					this.setEditModeStatus(false);
					this.shortcutForm.reset();
				},
				error: err => {
					this.utilityService.displayErrorSnackbar(err);
				}
			});
	}

	setEditModeStatus(status: boolean, editIndex = -1) {
		this.editIndex = editIndex;
		this.isEditMode = status;
		this.addUpdateShortcut = status;
	}

	private updateShortcutPriority() {
		this.updatePriorityIndex();
		const payload = { items: this.shortcutList.map(item => ShortcutPriorityPayload.mapFromViewModel(item)) };
		this.shortcutWrapperService
			.updateShortcutPriority(payload)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: noop,
				error: error => {
					this.utilityService.displayErrorSnackbar(error);
				}
			});
	}

	private updatePriorityIndex() {
		this.shortcutList.forEach((item, index: number) => (item.priority = index + 1));
	}

	onCancel() {
		this.setEditModeStatus(false);
		this.shortcutForm.reset();
	}
}
