import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, TemplateRef } from "@angular/core";
import { CommonModule } from "@angular/common";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { ButtonComponent } from "@ui/button/button.component";
import { FormControl } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { takeUntil } from "rxjs";
import { BaseControlComponent } from "@ui/shared-resources/components/base-control.component";
import { IMultiLevelCheckbox } from "../model/IMultiLevelCheckbox";

@Component({
	selector: "app-multilevel-checkbox-item",
	standalone: true,
	imports: [CommonModule, TranslocoModule, AccordionModule, InputCheckboxComponent, ButtonComponent],
	templateUrl: "./multilevel-checkbox-item.component.html",
	styleUrls: ["./multilevel-checkbox-item.component.scss"],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "ui" }],
})
export class MultilevelCheckboxItemComponent extends BaseControlComponent implements OnInit, OnChanges {
  @Input() data: IMultiLevelCheckbox;
  @Input() parentLabelTemplateRef: TemplateRef<any>;
  @Input() childLabelTemplateRef: TemplateRef<any>;

  @Output() valueChanged: EventEmitter<void> = new EventEmitter<void>();

  public isChildLoading: boolean = false;
  public activeLanguage = TranslationLanguageEnum.ENGLISH;
  public translationLanguageEnum = TranslationLanguageEnum;

  public mainCheckboxControl: FormControl<boolean | null> = new FormControl<boolean | null>(null);
  public isParentOpen: boolean = false;
  public isAnySelected: boolean = false;
  public isAllSelected: boolean = false;

  constructor(private translocoService: TranslocoService) {
    super();
  }

  ngOnInit(): void {
    this.handleLanguageChange();
  }

  override ngOnChanges(changes: SimpleChanges): void {
    if(changes["data"]) {
      if(changes["data"].currentValue) {
        this.mainCheckboxControl.setValue(!!changes["data"].currentValue?.isChecked);
      }

      this.checkIsAllSelected();
      this.checkIsAnySelected();
    }
  }

  public checkIsAllSelected() {
    this.isAllSelected = this.data.children.every(row => !!row?.isChecked);
  }
  
  public checkIsAnySelected() {
    this.isAnySelected = this.data.children.some(row => !!row?.isChecked);
  }

  private handleLanguageChange() {
		this.activeLanguage = this.translocoService.getActiveLang() as TranslationLanguageEnum;
		this.translocoService.langChanges$.pipe(takeUntil(this.unsubscribe$)).subscribe({
			next: lang => (this.activeLanguage = lang as TranslationLanguageEnum)
		});
	}

  public checkboxChange(event: boolean) {
		this.isParentOpen = event;

    this.data.isChecked = event;
    this.data.children.forEach(row => row.isChecked = event);
    
    this.handleValueChange();
	}

  public childCheckboxChange(event: boolean, index: number) {
    this.data.children[index].isChecked = event;

    if(event) {
      this.data.isChecked = true;
      this.mainCheckboxControl.setValue(true);
    }
    else if(this.data.children.every(row => !row?.isChecked)) {
      this.data.isChecked = false;
      this.mainCheckboxControl.setValue(false);
    }

    this.handleValueChange();
  }

  public clearSelection() {
    this.data.children.forEach(row => row.isChecked = false);
    this.data.isChecked = false;
    this.mainCheckboxControl.setValue(false);
    this.handleValueChange();
  }

  public handleValueChange() {
    this.checkIsAllSelected();
    this.checkIsAnySelected();
    this.valueChanged.emit();
  }
}
