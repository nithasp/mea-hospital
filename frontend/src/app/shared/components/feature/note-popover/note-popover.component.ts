import { CommonModule } from "@angular/common";
import { Component, Input, OnChanges, OnInit, SimpleChanges } from "@angular/core";
import { FormControl } from "@angular/forms";
import { ThemePalette } from "@angular/material/core";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { ShortcutEnum } from "@shared/enums/shortcut.enum";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { ButtonComponent } from "@ui/button/button.component";
import { ButtonSize, ButtonVariant } from "@ui/button/button.type";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { IconComponent } from "@ui/icon/icon.component";
import { PopoverModule } from "@ui/popover/popover.module";

import { SearchShortcutComponent } from "../search-shortcut/search-shortcut.component";
import { ActivatedRoute } from "@angular/router";
import { TEXT_AREA_MAX_CHARS } from "@shared/constants/utility";

@Component({
	selector: "app-note-popover",
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		ButtonComponent,
		IconComponent,
		PopoverModule,
		SearchShortcutComponent,
		InputTextareaComponent,
		IsEmptyPipe
	],
	templateUrl: "./note-popover.component.html",
	styleUrls: ["./note-popover.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class NotePopoverComponent implements OnInit, OnChanges {
	@Input() isFormBased: boolean = false;
	@Input() control: FormControl = new FormControl();
	@Input() notes: string | null;
	@Input() isShortcutRequired: boolean = false;
	@Input() shortcutEnum: string = ShortcutEnum.ALERT_NOTE;
	@Input() isOnlyView: boolean = false;
	@Input() isLoading: boolean = false;
	@Input() isDisabled: boolean = false;

	@Input() noteBtnVariant: ButtonVariant = "dashed";
	@Input() noteBtnTheme: ThemePalette = "accent";
	@Input() noteBtnSize: ButtonSize = "sm";
	@Input() noteDefaultIcon: string = "note";
	@Input() noteDefaultClass: string = "!border-accent-300 !bg-accent-100";
	@Input() noteFilledIcon: string = "form-checked";
	@Input() noteFilledClass: string = "!bg-highlight !border-primary-default";
	@Input() btnTextClass: string = "";
	@Input() btnText: string = "";
	@Input() titleText: string;
	@Input() labelText: string;
  @Input() showIcon: boolean = true;

	public isPopoverOpen: boolean = false;
	public notesControl: FormControl = new FormControl();
	public isEditMode: boolean = true;
	public textAreaMaxChar = TEXT_AREA_MAX_CHARS;

	constructor(private activeRoute: ActivatedRoute) {
		const isViewOnly = this.activeRoute.snapshot.data["isViewOnly"];

		if (isViewOnly) this.isOnlyView = true;
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["isDisabled"]?.previousValue !== changes["isDisabled"]?.currentValue) {
			if (changes["isDisabled"]?.currentValue) {
				this.notesControl.reset();
				this.notesControl.disable();
			} else {
				this.notesControl.enable();
			}
		}
	}

	ngOnInit(): void {
		if (this.notesValue || this.isOnlyView) {
			this.isEditMode = false;
		}
	}

	get notesValue(): string | null {
		return this.isFormBased ? this.control.value : this.notes;
	}

	public viewNote() {
		if (this.notesValue) {
			this.isEditMode = false;
		}

		this.isPopoverOpen = true;
	}

	public closePopover() {
		if (!this.isOnlyView) {
			this.notesControl.setValue(this.control.value);
		}
		this.isPopoverOpen = false;
	}

	public editNote() {
		this.isEditMode = true;
		this.notesControl.setValue(this.control.value);
	}

	public submitNote() {
		this.control.setValue(this.notesControl.value);

		this.isPopoverOpen = false;
	}

	public onShortcutNoteClick(note: string) {
		this.notesControl.setValue(note);
	}
}
