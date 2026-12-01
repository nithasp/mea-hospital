import { Observable, Subject, merge, of, timer } from "rxjs";
import { debounce, debounceTime, finalize, map, switchMap } from "rxjs/operators";

import { CommonModule } from "@angular/common";
import {
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	ElementRef,
	EventEmitter,
	Input,
	OnInit,
	Output,
	TemplateRef,
	ViewChild,
	ViewContainerRef
} from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEBOUNCE_TIME, DIALOG_WIDTH_XL } from "@shared/constants/utility";
import { trimSpaces } from "@shared/functions/utility.functions";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { ButtonComponent } from "@ui/button/button.component";
import { ChipComponent } from "@ui/chips/chip/chip.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { IconComponent } from "@ui/icon/icon.component";

import { ManageShortcutDialogV2Component } from "./manage-shortcut-dialog/manage-shortcut-dialog-v2.component";
import { SearchShortcutV2ViewModel } from "@shared/models/view/search-shortcut-v2.view";
import { LoaderComponent } from "@ui/loaders/loader/loader.component";
import { SearchShortcutV2Service } from "./shared/search-shortcut-v2.service";

@Component({
	selector: "app-search-shortcut-v2",
	standalone: true,
	imports: [
		CommonModule,
		InputTextComponent,
		ButtonComponent,
		IconComponent,
		ChipSetComponent,
		TranslocoModule,
		ChipComponent,
		LoaderComponent
	],
	templateUrl: "./search-shortcut-v2.component.html",
	styleUrls: ["./search-shortcut-v2.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class SearchShortcutV2Component extends BaseComponent implements OnInit {
	@ViewChild("dragChip", { read: ElementRef }) private _dragChip: ElementRef<any>;
	@Input() isManageSize: boolean = true;
	@Input() titleCreate: string;
	@Input() titleEdit: string;
	@Input() dialogDescription: string;
	@Input() compactMode: boolean = false;
	@Input({ required: true }) formContent: TemplateRef<ElementRef>;
	@Output() shortcutNoteClick = new EventEmitter<SearchShortcutV2ViewModel>();
	@Output() updateAndApply = new EventEmitter<FormGroup<any>["value"]>();

	protected searchControl = new FormControl<string>("");
	protected slider = document.querySelector<HTMLElement>(".parent");
	protected tempShortcutList: SearchShortcutV2ViewModel[] = [];
	protected isLoading: boolean = false;
	protected filteredShortcutList$: Observable<SearchShortcutV2ViewModel[]> = timer(0).pipe(
		this.pickUntil(),
		switchMap(() => merge(this.searchControl.valueChanges, this._getListReady$)),
		debounceTime(DEBOUNCE_TIME),
		switchMap(searchString => {
			if (searchString?.length) {
				const filteredList = this.tempShortcutList.filter(filteredItem =>
					filteredItem?.title.toLowerCase().includes(trimSpaces(searchString.toLowerCase()))
				);

				return of(filteredList);
			} else {
				return of(this.tempShortcutList);
			}
		})
	);

	private _getListReady$: Subject<void> = new Subject();

	constructor(
		private _matDialog: MatDialog,
		private _utilityService: UtilityService,
		private _cdr: ChangeDetectorRef,
		private _viewContainerRef: ViewContainerRef,
		private _searchShortcutV2Service: SearchShortcutV2Service
	) {
		super();
	}

	ngOnInit() {
		this._getShortcuts();
	}

	protected manageShortcutDialog() {
		this._matDialog
			.open(ManageShortcutDialogV2Component, {
				autoFocus: false,
				width: DIALOG_WIDTH_XL,
				viewContainerRef: this._viewContainerRef,
				data: {
					titleCreate: this.titleCreate,
					titleEdit: this.titleEdit,
          description: this.dialogDescription,
					formContent: this.formContent
				}
			})
			.afterClosed()
			.subscribe(res => {
				if (res) {
					this.updateAndApply.emit(res);
				}

				this._searchShortcutV2Service.formCreate.reset();
				this._getShortcuts();
			});
	}

	protected onShortcutNoteClick(noteTitle: SearchShortcutV2ViewModel) {
		this.shortcutNoteClick.emit(noteTitle);
	}

	protected scrollChipRight() {
		this._dragChip.nativeElement.scrollTo({
			left: this._dragChip.nativeElement.scrollLeft + 120,
			behavior: "smooth"
		});
	}

	protected scrollChipLeft() {
		this._dragChip.nativeElement.scrollTo({
			left: this._dragChip.nativeElement.scrollLeft - 120,
			behavior: "smooth"
		});
	}

	protected scrollEvent(event: WheelEvent) {
		if (event.deltaX > 0) {
			this.scrollChipRight();
		} else {
			this.scrollChipLeft();
		}
	}

	private _getShortcuts() {
		this.isLoading = true;
		this._cdr.markForCheck();

		this._searchShortcutV2Service
			.getList()
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this._cdr.markForCheck();
					this.isLoading = false;
				})
			)
			.subscribe({
				next: response => {
					this.tempShortcutList = response;
					this._getListReady$.next();
				},
				error: err => {
					this._utilityService.displayErrorSnackbar(err.error.data);
				}
			});
	}
}
