import { takeUntil } from "rxjs/operators";

import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, TemplateRef } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatInputModule } from "@angular/material/input";
import { MatRadioChange, MatRadioModule } from "@angular/material/radio";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { AvatarComponent } from "@ui/avatar/avatar.component";
import { ButtonComponent } from "@ui/button/button.component";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { BaseControlComponent } from "@ui/shared-resources/components/base-control.component";

@Component({
	selector: "app-input-radio",
	templateUrl: "./input-radio.component.html",
	styleUrls: ["./input-radio.component.scss"],
	standalone: true,
	imports: [
		CommonModule,
		MatRadioModule,
		ReactiveFormsModule,
		MatInputModule,
		ButtonComponent,
		InputTextComponent,
		IsEmptyPipe,
		TranslocoModule,
		AvatarComponent
	],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "ui" }]
})
export class InputRadioComponent extends BaseControlComponent implements OnInit, OnChanges {
	@Input() data: IRadio[] | string = [];
	@Input() isBlock: boolean = false;
	@Input() isGrid: boolean = false;
	@Input() isRadioCheckbox: boolean = false;
	@Input() isRadioChipTransparent: boolean = false;
	@Input() isRadioChip: boolean = false;
	@Input() isGridCols: number = 1;
	@Input() gridGap: string = "";
	@Input() isTextNormal: boolean = false;
	@Input() cssClass: string = "";
	@Input() isRAdioAlign: boolean = false;
	@Input() contentTemplateRef: TemplateRef<any>;
	@Input() labelTemplateRef: TemplateRef<any>;
	@Input() radioGroupClass: string = "";
	@Input() labelClass: string = "";
  @Input() defaultValue: any;

	@Output() selectionChanged = new EventEmitter<any>();

	selectedValue: any;
	radioButtons: IRadio[] = [];
	activeLanguage = TranslationLanguageEnum.ENGLISH;
	translationLanguageEnum = TranslationLanguageEnum;

	constructor(private translocoService: TranslocoService) {
		super();
	}

	override ngOnChanges(changes: SimpleChanges) {
		super.ngOnChanges(changes);
		if (changes["data"] && !changes["data"].firstChange) {
			this.setData();
		}
	}

	ngOnInit() {
		this.setData();
		this.handleLanguageChange();
    this.setDefaultValueAsSelected();
	}

  private setDefaultValueAsSelected () {
    if (this.defaultValue) this.selectedValue = this.defaultValue
  }

	onChange(event: MatRadioChange) {
		if (event.value !== null && event.value !== undefined) {
			this.selectedValue = event.value;
			this.selectionChanged.emit(event.value);
		}
	}

	private setData() {
		if (typeof this.data === "string") {
			this.radioButtons = [{ label: this.data, value: this.label }];
		} else {
			this.radioButtons = this.data;
		}
	}

	private handleLanguageChange() {
		this.activeLanguage = this.translocoService.getActiveLang() as TranslationLanguageEnum;
		this.translocoService.langChanges$.pipe(takeUntil(this.unsubscribe$)).subscribe({
			next: lang => (this.activeLanguage = lang as TranslationLanguageEnum)
		});
	}
}
