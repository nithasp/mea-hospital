import { of, switchMap } from "rxjs";
import { finalize } from "rxjs/operators";

import { CommonModule } from "@angular/common";
import {
	ChangeDetectorRef,
	Component,
	ElementRef,
	EventEmitter,
	Input,
	OnInit,
	Output,
	ViewChild
} from "@angular/core";
import { FormControl } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DIALOG_WIDTH } from "@shared/constants/utility";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { trimSpaces } from "@shared/functions/utility.functions";
import { SearchShortcutViewModel } from "@shared/models/view/search-shortcut.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { ShortcutHttpService } from "@shared/services/local-services/http/shortcut-http.service";
import { ShortcutWrapperService } from "@shared/services/local-services/wrapper/shortcut-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { ChipComponent } from "@ui/chips/chip/chip.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { IconComponent } from "@ui/icon/icon.component";

import { ManageShortcutDialogComponent } from "./manage-shortcut-dialog/manage-shortcut-dialog.component";

@Component({
	selector: "app-search-shortcut",
	standalone: true,
	imports: [
		CommonModule,
		InputTextComponent,
		ButtonComponent,
		IconComponent,
		ChipSetComponent,
		ManageShortcutDialogComponent,
		TranslocoModule,
		ChipComponent
	],
	templateUrl: "./search-shortcut.component.html",
	styleUrls: ["./search-shortcut.component.scss"],
	providers: [ShortcutWrapperService, ShortcutHttpService, { provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class SearchShortcutComponent extends BaseComponent implements OnInit {
	@ViewChild("dragChip", { read: ElementRef }) public dragChip: ElementRef<any>;
	@Input() isManageSize: boolean = true;
	@Input() title: string;
	@Input() shortcutType: string;
	@Input() compactMode: boolean = false;

	@Output() shortcutNoteClick = new EventEmitter<string>();

	searchControl = new FormControl<string>("");
	slider = document.querySelector<HTMLElement>(".parent");
	shortcutList: SearchShortcutViewModel[] = [];
	filteredShortcutList: SearchShortcutViewModel[] = this.shortcutList;
	shortcutEnumId: number;
	isLoading: boolean = false;

	constructor(
		private matDialog: MatDialog,
		private utilityService: UtilityService,
		private masterDataService: MasterDataService,
		private shortcutWrapperService: ShortcutWrapperService,
		private _cdr: ChangeDetectorRef
	) {
		super();
	}

	ngOnInit() {
		this.getShortcutTypes();
		this.handleSearch();
	}

	getShortcutTypes() {
		this.isLoading = true;
		return this.masterDataService
			.getMasterTypes(MasterDataEnum.SHORTCUT_FUNCTIONALITIES)
			.pipe(
				switchMap(response => {
					this.shortcutEnumId = response.items.filter(value => value.label === this.shortcutType)[0]?.idInt;
					if (this.shortcutEnumId) {
						return this.shortcutWrapperService.getShortcuts(this.shortcutEnumId);
					}
					return of([]);
				})
			)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
          this.isLoading = false;
					this._cdr.markForCheck();
				})
			)
			.subscribe({
				next: response => {
					this.shortcutList = response;
					this.filteredShortcutList = response;
				},
				error: err => {
					this.utilityService.displayErrorSnackbar(err);
				}
			});
	}

	handleSearch() {
		this.searchControl.valueChanges.pipe(this.pickUntil()).subscribe({
			next: response => {
				this.searchItems(response as string);
			}
		});
	}

	manageShortcutDialog() {
		this.matDialog.open(ManageShortcutDialogComponent, {
			autoFocus: false,
			width: DIALOG_WIDTH,
			data: {
				title: this.title,
				shortcutEnumId: this.shortcutEnumId,
				shortcutList: this.shortcutList
			}
		});
	}

	onShortcutNoteClick(noteTitle: SearchShortcutViewModel) {
		this.shortcutNoteClick.emit(noteTitle.actualText);
	}

	searchItems(searchString: string) {
		this.filteredShortcutList = this.applyStaticSearch(searchString);
	}

	private applyStaticSearch(searchString: string) {
		return searchString
			? this.shortcutList.filter(filteredItem =>
					filteredItem?.title.toLowerCase().includes(trimSpaces(searchString.toLowerCase()))
			  )
			: this.shortcutList;
	}

	scrollChipRight() {
		this.dragChip.nativeElement.scrollTo({
			left: this.dragChip.nativeElement.scrollLeft + 120,
			behavior: "smooth"
		});
	}

	scrollChipLeft() {
		this.dragChip.nativeElement.scrollTo({
			left: this.dragChip.nativeElement.scrollLeft - 120,
			behavior: "smooth"
		});
	}

	scrollEvent(event: WheelEvent) {
		if (event.deltaX > 0) {
			this.scrollChipRight();
		} else {
			this.scrollChipLeft();
		}
	}
}
