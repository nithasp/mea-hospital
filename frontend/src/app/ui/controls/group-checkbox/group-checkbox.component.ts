import { CommonModule } from "@angular/common";
import {
	AfterViewInit,
	Component,
	EventEmitter,
	Input,
	OnChanges,
	OnInit,
	Output,
	SimpleChanges,
	ViewChild
} from "@angular/core";
import { FormControl } from "@angular/forms";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { SelectComponent } from "@ui/controls/select/select.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { BaseControlComponent } from "@ui/shared-resources/components/base-control.component";
import { TextTitleComponent } from "@ui/text/text-title/text-title.component";
import { FiltersComboStateService } from "@shared/components/wrapper/filters-combo/filters-combo-state.service";
import { PopoverModule } from "@ui/popover/popover.module";
import { ChipComponent } from "@ui/chips/chip/chip.component";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { TranslocoService } from "@jsverse/transloco";
import { Observable, Subscription, take, takeUntil, tap } from "rxjs";
import { IconComponent } from "@ui/icon/icon.component";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";

@Component({
	selector: "app-group-checkbox",
	standalone: true,
	imports: [
		CommonModule,
		SelectComponent,
		TextTitleComponent,
		InputRadioComponent,
    PopoverModule,
    ChipComponent,
    IconComponent,
    LoaderContentComponent
	],
	templateUrl: "./group-checkbox.component.html",
	styleUrls: ["./group-checkbox.component.scss"]
})
export class GroupCheckboxComponent extends BaseControlComponent implements OnChanges, OnInit, AfterViewInit {
	@ViewChild("radioComponent") radioComponent: InputRadioComponent;

  @Input() mainCheckboxControl: FormControl<string | number | boolean | null> = new FormControl<string | number | boolean | null>(null);
  @Input() subCheckboxControl: FormControl<string | number | boolean | null> = new FormControl<string | number | boolean | null>(null);
	@Input() items: Array<AutoCompleteOption<{}>> = [];
	@Input() subItems: Array<AutoCompleteOption<{ status: string }>> = [];
	@Input() headerText: string | null = "Select Value";
	@Input() isReset: boolean;
	@Input() isClearSelected: any = false;
	@Input() showSelectionCount: boolean = false;
	@Input() setInitialValueAsDefault: boolean = false;
	@Input() closeOnSubItemSelect: boolean = true;
	
  @Input() isAsync: boolean = false;
  @Input() parentApi!: (pageConfig: ICommonFiltersV2) => Observable<Array<AutoCompleteOption<any>>>;
	@Input() parentFilters: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
  @Input() childApi!: (pageConfig: ICommonFiltersV2) => Observable<Array<AutoCompleteOption<any>>>;
	@Input() childFilters: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

	@Output() valueChanged = new EventEmitter<any>();

	public radioItems: Array<IRadio> = [];
	public radioSubItems: Array<IRadio> = [];
	public isSelected: boolean = false;
  public activeLanguage = TranslationLanguageEnum.ENGLISH;
	public translationLanguageEnum = TranslationLanguageEnum;
  public isPopoverOpen: boolean = false;
  public selectedMainValue: string | number | boolean;
  public selectedSubValue: string | number | boolean;
  public selectedSubStatusValue?: string;
  
  public isParentLoading: boolean = false;
  public isChildLoading: boolean = false;
  private parentApiSubscription: Subscription;
	private childApiSubscription: Subscription;

	constructor(
    private filtersComboStateService: FiltersComboStateService, 
    private translocoService: TranslocoService
  ) {
		super();
	}

	ngOnInit() {
    if(this.isAsync) {
      this.getParent();
    } else {
      this.setRadioItems();
      this.setRadioSubItems();
    }
    this.handleLanguageChange();

    this.mainCheckboxControl.valueChanges.subscribe(mainValue => {
      this.selectedMainValue = this.getLabel(mainValue, this.items);
      this.setMainValueInRadioComponent(mainValue);
      if(this.isAsync) this.getChildren();
    })
    this.subCheckboxControl.valueChanges.subscribe(subValue => {
      this.setMainValueInRadioComponent(this.mainCheckboxControl.value);
      this.selectedSubValue = this.getLabel(subValue, this.subItems);
      this.selectedSubStatusValue = this.getLabel(subValue, this.subItems, "status");
    });
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			if(!this.isAsync) this.setDefaultItem();
		}, 100);
	}

  setInit(){
    this.setMainValueInRadioComponent(this.mainCheckboxControl.value);
    if(this.items.length > 0){
      this.selectedMainValue = this.getLabel(this.mainCheckboxControl.value, this.items);
    }
      if(this.isAsync) this.getChildren();
      this.setMainValueInRadioComponent(this.mainCheckboxControl.value);
      if(this.subItems.length > 0)
      this.selectedSubValue = this.getLabel(this.subCheckboxControl.value, this.subItems);
      this.selectedSubStatusValue = this.getLabel(this.subCheckboxControl.value, this.subItems, "status");
  }

	override ngOnChanges(changes: SimpleChanges) {
		super.ngOnChanges(changes);
		if (changes["isReset"] && !changes["isReset"].firstChange && this.items.length > 0) {
			this.mainCheckboxControl.patchValue(this.items[0].id);
			this.mainCheckboxControl.patchValue(null);
		  this.subCheckboxControl.patchValue(null);
      
			this.isSelected = false;
		}
		if (
			changes["items"] &&
			changes["items"].currentValue &&
			(changes["items"].currentValue as Array<AutoCompleteOption<any>>).length &&
			!this.mainCheckboxControl.value &&
			changes["flag"]
		) {
			this.mainCheckboxControl.patchValue(
				(changes["items"].currentValue as Array<AutoCompleteOption<any>>)[0].id
			);
		}
		if (
			changes["isClearSelected"] &&
			!changes["isClearSelected"].firstChange &&
			this.items.length > 0 &&
			this.radioComponent
		) {

      this.radioComponent.selectedValue = null;
			this.mainCheckboxControl.patchValue(null);
			this.filtersComboStateService.resetValue$.next(false);
		}
	}

  setMainValueInRadioComponent(value: number | string | boolean | null) {
    // viewInit buffer
    setTimeout(() => {
      if(this.radioComponent) this.radioComponent.selectedValue = value;
		}, 100);
  }

	handleSelectionChange(selectedItem: string | number | boolean) {
		this.mainCheckboxControl.patchValue(null);
		this.subCheckboxControl.patchValue(null);

    if(!Array.isArray(selectedItem)) {
      this.selectedMainValue = this.getLabel(selectedItem, this.items);
    }
    this.selectedSubValue = "";
    this.selectedSubStatusValue = "";
	}

	private setRadioItems() {
		this.radioItems = this.items.map((item, index) => ({
			value: item?.id ?? index,
			label$: item.displayValue$,
			label: item.value as string,
		}));
	}
  
  private setRadioSubItems() {
    this.radioSubItems = this.subItems.map((item, index) => ({
			value: item?.id ?? index,
			label$: item.displayValue$,
			label: item.value as string,
      status: item?.data?.status
		}));
	}

	private setDefaultItem() {
		if (!this.mainCheckboxControl.value && this.items.length && this.setInitialValueAsDefault) {
			this.mainCheckboxControl.patchValue(this.items[0].id);
      this.setMainValueInRadioComponent(this.items[0].id);
      this.selectedMainValue = this.items[0].value;
		} else {
			this.radioSelectionChange(this.mainCheckboxControl.value, false);
		}
	}

  private setDefaultSubItem() {
    if (!this.subCheckboxControl.value && this.subItems.length && this.setInitialValueAsDefault) {
			this.subCheckboxControl.patchValue(this.subItems[0].id);
      this.setMainValueInRadioComponent(this.items[0].id);
      this.selectedSubValue = this.subItems[0].value;
		}
  }

	radioSelectionChange(value: number | string | boolean | null, clearValue: boolean = true) {
		this.isSelected = true;

    this.selectedMainValue = this.getLabel(value, this.items);
    this.setMainValueInRadioComponent(value);
		this.subCheckboxControl.patchValue(null);
    this.selectedSubValue = "";
    this.selectedSubStatusValue = "";
    
    let selectedParent = this.items.find(item => item.id == value);
    this.valueChanged.emit({'type': "parent", "value": selectedParent});
	}

  private handleLanguageChange() {
		this.activeLanguage = this.translocoService.getActiveLang() as TranslationLanguageEnum;
		this.translocoService.langChanges$.pipe(takeUntil(this.unsubscribe$)).subscribe({
			next: lang => (this.activeLanguage = lang as TranslationLanguageEnum)
		});
	}

  subItemSelectionChange(selectedItem: string | number | boolean) {
    if(this.closeOnSubItemSelect) this.isPopoverOpen = false;
    if(!Array.isArray(selectedItem)) {
      this.selectedSubValue = this.getLabel(selectedItem, this.subItems);
      this.selectedSubStatusValue = this.getLabel(selectedItem, this.subItems, "status");

      let selectedChild = this.subItems.find(subItem => subItem.id == selectedItem);
      this.valueChanged.emit({'type': "child", "value": selectedChild});
    }
  }

  getLabel(itemId: string | number | boolean | any, items: Array<AutoCompleteOption<any>>, key: string = "value") {
    const selectedItem = items.find(
      row => row.id === itemId
    );

    return (key === "value") ? selectedItem?.value : selectedItem?.data?.[key];
  }

  public getParent() {
		this.isParentLoading = true;

		this.parentApiSubscription?.unsubscribe();

		this.parentApiSubscription = this.parentApi(this.parentFilters)
			.pipe(take(1), takeUntil(this.unsubscribe$))
			.pipe(
				tap({
					subscribe: () => (this.isParentLoading = true),
					finalize: () => (this.isParentLoading = false)
				})
			)
			.subscribe({
				next: (response: any) => {
          this.radioSubItems = [];

          this.items = response?.content ?? [];
          if(this.setInitialValueAsDefault) {
            setTimeout(() => {
              this.setDefaultItem();
            }, 300);
          }else {
            this.selectedMainValue = this.getLabel(this.mainCheckboxControl.value, this.items);
          }
          this.setRadioItems();
				},
				error: err => {},
				complete: () => (this.isParentLoading = false)
			});
	}

	public getChildren() {
    if(!this.mainCheckboxControl.value) return;

		this.isChildLoading = true;

    this.childFilters.parent_id = this.mainCheckboxControl.value;

		this.childApiSubscription?.unsubscribe();

		this.childApiSubscription = this.childApi(this.childFilters)
			.pipe(take(1), takeUntil(this.unsubscribe$))
			.pipe(
				tap({
					subscribe: () => (this.isChildLoading = true),
					finalize: () => (this.isChildLoading = false)
				})
			)
			.subscribe({
				next: (response: any) => {
          this.subItems = response?.content ?? [];
          if(this.setInitialValueAsDefault) {
            this.subCheckboxControl.patchValue(this.subItems[0].id);
            this.selectedSubValue = this.subItems[0].value;
            this.setDefaultSubItem();
          }else {
            this.selectedSubValue = this.getLabel(this.subCheckboxControl.value, this.subItems);
          }
          this.setRadioSubItems();
          delete this.childFilters.parent_id;

          if(this.subCheckboxControl.value) {
            this.selectedSubValue = this.getLabel(this.subCheckboxControl.value, this.subItems);
          }
				},
				error: err => {},
				complete: () => (this.isChildLoading = false)
			});
	}
}
