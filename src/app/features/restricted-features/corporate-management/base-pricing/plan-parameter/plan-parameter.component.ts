/* eslint-disable @angular-eslint/no-empty-lifecycle-method */
import { CommonModule } from "@angular/common";
import { AfterViewInit, Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { FormGroup, ReactiveFormsModule } from "@angular/forms";
import { MatButtonModule } from "@angular/material/button";
import { MatCheckboxModule } from "@angular/material/checkbox";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatPaginatorModule, PageEvent } from "@angular/material/paginator";
import { MatRadioModule } from "@angular/material/radio";
import { MatTableModule } from "@angular/material/table";
import { RouterLink, RouterLinkActive } from "@angular/router";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { FilterEnum } from "@shared/enums/filter.enum";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { IconComponent } from "@ui/icon/icon.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { CorpCatalogPricingForm, PayerCorpPricingItemsForm } from "@shared/models/forms/corp-catalog-pricing.form";
import { CustomPaginatorDirective } from "@shared/directives/custom-paginator.directive";
import { CorpManagementPayerPlanViewModel } from "@shared/models/view/corp-management-payer-plan.view";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { NotePopoverComponent } from "@shared/components/feature/note-popover/note-popover.component";
import { PayerPlanDatasourcePipe } from "./payer-plan-datasource.pipe";
import { BasePricingComponent } from "../base-pricing.component";
import { MatProgressBarModule } from "@angular/material/progress-bar";
import { PopoverModule } from "@ui/popover/popover.module";
import { isNullOrUndefined } from "@shared/functions";

@Component({
	standalone: true,
	selector: "app-plan-parameter",
	templateUrl: "./plan-parameter.component.html",
	styleUrls: ["./plan-parameter.component.scss"],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "ui" }],
	imports: [
		CommonModule,
		RouterLink,
		RouterLinkActive,
		TranslocoModule,
		PageLayoutsModule,
		HeaderModule,
		PageModule,
		BreadcrumbComponent,
		ErrorHandlerComponent,
		CardComponent,
		PageFiltersComponent,
		ButtonComponent,
		IconComponent,
		GenericTableModule,
		ReactiveFormsModule,
		MatRadioModule,
		InputRadioComponent,
		BlockInfoComponent,
		InputSlideToggleComponent,
		TextInfoComponent,
		SelectComponent,
		InputTextComponent,
		BlockEmptyComponent,
		MatTableModule,
		MatButtonModule,
		MatCheckboxModule,
		MatFormFieldModule,
		InputCheckboxComponent,
		MatPaginatorModule,
		CustomPaginatorDirective,
		IsEmptyPipe,
		NotePopoverComponent,
		PayerPlanDatasourcePipe,
		MatProgressBarModule,
		PopoverModule
	]
})
export class PlanParameterComponent extends BaseComponent implements OnInit, AfterViewInit {
	@Input({ required: true }) basePricingForm: FormGroup<CorpCatalogPricingForm>;
	@Input() showingItemMap: Map<number, CorpManagementPayerPlanViewModel> = new Map();
	@Input() pageIndex: number = 0;
	@Input() length = 0;
	@Input() pageSize = 25;

	@Output() pageChanged = new EventEmitter<PageEvent>();
	@Output() filterChanged = new EventEmitter<IFilterData>();

	public sessionFilterData: IFilterData;
	public listingTileEnum: any;
	public isFilterEmpty: any;
	public filterConfig: Array<IFilterConfig> = [];

	displayedColumns: string[] = [
		"corpCompanyName",
		"corpPlanName",
		"parameterOpdPrice",
		"parameterOpdDC",
		"parameterOpdCover",
		"parameterOpdReimbPrice",
		"parameterOpdReimbName",
		"parameterIpdPrice",
		"parameterIpdDC",
		"parameterIpdCover",
		"parameterIpdReimbPrice",
		"parameterIpdReimbName"
	];
	customColumns: Array<string> = [
		"header-row-searh-input-group",
		"header-row-opd-standard-selling-price",
		"header-row-opd-dc",
		"header-row-opd-cover",
		"header-row-opd-reimbursement-price",
		"header-row-opd-reimbursement-name",
		"header-row-ipd-standard-selling-price",
		"header-row-ipd-dc",
		"header-row-ipd-cover",
		"header-row-ipd-reimbursement-price",
		"header-row-ipd-reimbursement-name"
	];

	constructor(private translocoService: TranslocoService, protected basePricingComponent: BasePricingComponent) {
		super();
	}

	ngAfterViewInit(): void {
		this._setupFormBehavior();

		setTimeout(() => {
			this.setFilterConfig();
			// this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	ngOnInit(): void {}

	protected handleFilters(event: IFilterData) {
		this.filterChanged.emit(event);
	}

	protected pageFilterReset(event: IFilterData) {
		this.filterChanged.emit(event);
	}

	protected onPageChanges(event: PageEvent): void {
		this.pageChanged.emit(event);
	}

	protected opdStandardSellingPriceChanges(value: boolean): void {
		this.basePricingForm.controls.planParameter.value?.forEach(element => {
			element.controls.parameterOpdPrice.setValue(value ? this.basePricingForm.value.opdPrice ?? null : null, {
				emitEvent: false
			});
			if (value && this.basePricingForm.value.opdPrice) {
				element.controls.parameterOpdCover.enable();
			} else {
				element.controls.parameterOpdCover.disable();
			}
		});
	}

	protected ipdStandardSellingPriceChanges(value: boolean): void {
		this.basePricingForm.controls.planParameter.value?.forEach(element => {
			element.controls.parameterIpdPrice.setValue(value ? this.basePricingForm.value.ipdPrice ?? null : null, {
				emitEvent: false
			});
			if (value && this.basePricingForm.value.ipdPrice) {
				element.controls.parameterIpdCover.enable();
			} else {
				element.controls.parameterIpdCover.disable();
			}
		});
	}

	protected opdCoverCheckedChanges(value: boolean): void {
		if (value) {
			this.basePricingForm.controls.opdReimbursement.enable({
				emitEvent: false
			});
		} else {
			this.basePricingForm.controls.opdReimbursement.reset(undefined, {
				emitEvent: false
			});
			this.basePricingForm.controls.opdReimbursement.disable({
				emitEvent: false
			});
		}

		this.basePricingForm.controls.planParameter.value?.forEach(element => {
			if (element.value.parameterOpdPrice) {
				element.controls.parameterOpdCover.setValue(value, {
					emitEvent: false
				});

				if (value) {
					element.controls.parameterOpdReimbPrice.enable({
						emitEvent: false
					});
					element.controls.parameterOpdReimbName.enable({
						emitEvent: false
					});
					element.controls.parameterOpdReimbPrice.setValue(
						this.basePricingForm.value.opdReimbursement ?? element.value.parameterOpdPrice ?? null,
						{
							emitEvent: false
						}
					);
				} else {
					element.controls.parameterOpdReimbPrice.reset(undefined, {
						emitEvent: false
					});
					element.controls.parameterOpdReimbName.reset(undefined, {
						emitEvent: false
					});
					element.controls.parameterOpdReimbPrice.disable({
						emitEvent: false
					});
					element.controls.parameterOpdReimbName.disable({
						emitEvent: false
					});
				}
			}
		});
	}

	protected ipdCoverCheckedChanges(value: boolean): void {
		if (value) {
			this.basePricingForm.controls.ipdReimbursement.enable({
				emitEvent: false
			});
		} else {
			this.basePricingForm.controls.ipdReimbursement.reset(undefined, {
				emitEvent: false
			});
			this.basePricingForm.controls.ipdReimbursement.disable({
				emitEvent: false
			});
		}

		this.basePricingForm.controls.planParameter.value?.forEach(element => {
			if (element.value.parameterIpdPrice) {
				element.controls.parameterIpdCover.setValue(value, {
					emitEvent: false
				});

				if (value) {
					element.controls.parameterIpdReimbPrice.enable({
						emitEvent: false
					});
					element.controls.parameterIpdReimbName.enable({
						emitEvent: false
					});
					element.controls.parameterIpdReimbPrice.setValue(
						this.basePricingForm.value.ipdReimbursement ?? element.value.parameterIpdPrice ?? null,
						{
							emitEvent: false
						}
					);
				} else {
					element.controls.parameterIpdReimbPrice.reset(undefined, {
						emitEvent: false
					});
					element.controls.parameterIpdReimbName.reset(undefined, {
						emitEvent: false
					});
					element.controls.parameterIpdReimbPrice.disable({
						emitEvent: false
					});
					element.controls.parameterIpdReimbName.disable({
						emitEvent: false
					});
				}
			}
		});
	}

	protected parameterOpdPriceChanges(data: string, formGroup: PayerCorpPricingItemsForm): void {
		this.basePricingForm.controls.opdStandardSellingPriceChecked.reset(undefined, {
			emitEvent: false
		});

		if ((data ?? "").toString().length) {
			formGroup.parameterOpdCover.enable();
      if(!this.basePricingForm.value.haveDiscount){
        formGroup.parameterOpdDC.enable();
      }
      if(this.basePricingForm.value.opdDiscountPercent){
        formGroup.parameterOpdDC.setValue(this.basePricingForm.value.opdDiscountPercent);
      }

		} else {
			formGroup.parameterOpdCover.reset(false);
      formGroup.parameterOpdDC.reset(undefined, {
        emitEvent: false
      });
      formGroup.parameterOpdDC.disable();
			formGroup.parameterOpdCover.disable();
			this.parameterOpdCoverChanges(false, formGroup);
		}
	}

	protected parameterIpdPriceChanges(data: string, formGroup: PayerCorpPricingItemsForm): void {
		this.basePricingForm.controls.ipdStandardSellingPriceChecked.reset(undefined, {
			emitEvent: false
		});

		if ((data ?? "").toString().length) {
			formGroup.parameterIpdCover.enable();
      if(!this.basePricingForm.value.haveDiscount){
        formGroup.parameterIpdDC.enable();
      }
      if(this.basePricingForm.value.ipdDiscountPercent){
        formGroup.parameterOpdDC.setValue(this.basePricingForm.value.ipdDiscountPercent);
      }
		} else {
			formGroup.parameterIpdCover.reset(false);
      formGroup.parameterIpdCover.reset(undefined, {
        emitEvent: false
      });
      formGroup.parameterIpdDC.disable();
			formGroup.parameterIpdCover.disable();
			this.parameterIpdCoverChanges(false, formGroup);
		}
	}

	protected parameterOpdDCChanges(data: string, formGroup: PayerCorpPricingItemsForm): void {
		if (
			Number(data ?? this.basePricingForm.value.opdDiscountPercent ?? 0) !=
				(this.basePricingForm.value.opdDiscountPercent ?? 0) &&
			this.basePricingForm.value.opdDiscountPercent
		) {
			this.basePricingForm.controls.opdDiscountPercent.reset(undefined, {
				emitEvent: false
			});
		}
	}

	protected parameterIpdDCChanges(data: string, formGroup: PayerCorpPricingItemsForm): void {
		if (
			Number(data ?? this.basePricingForm.value.ipdDiscountPercent ?? 0) !=
				(this.basePricingForm.value.ipdDiscountPercent ?? 0) &&
			this.basePricingForm.value.ipdDiscountPercent
		) {
			this.basePricingForm.controls.ipdDiscountPercent.reset(undefined, {
				emitEvent: false
			});
		}
	}

	protected parameterOpdCoverChanges(value: boolean, formGroup: PayerCorpPricingItemsForm): void {
		if (value) {
			formGroup.parameterOpdReimbPrice.enable({ emitEvent: false });
			formGroup.parameterOpdReimbName.enable({ emitEvent: false });

			formGroup.parameterOpdReimbPrice.setValue(
				formGroup.parameterOpdPrice.value ?? this.basePricingForm.value.opdPrice ?? null,
				{ emitEvent: false }
			);
		} else {
			this.basePricingForm.controls.opdCoverChecked.setValue(null, { emitEvent: false });
			formGroup.parameterOpdReimbPrice.reset(undefined, { emitEvent: false });
			formGroup.parameterOpdReimbName.reset(undefined, { emitEvent: false });

			formGroup.parameterOpdReimbPrice.disable({ emitEvent: false });
			formGroup.parameterOpdReimbName.disable({ emitEvent: false });
		}
	}

	protected parameterIpdCoverChanges(value: boolean, formGroup: PayerCorpPricingItemsForm): void {
		if (value) {
			formGroup.parameterIpdReimbPrice.enable({ emitEvent: false });
			formGroup.parameterIpdReimbName.enable({ emitEvent: false });

			formGroup.parameterIpdReimbPrice.setValue(
				formGroup.parameterIpdPrice.value ?? this.basePricingForm.value.ipdPrice ?? null,
				{ emitEvent: false }
			);
		} else {
			this.basePricingForm.controls.ipdCoverChecked.setValue(null, { emitEvent: false });
			formGroup.parameterIpdReimbPrice.reset(undefined, { emitEvent: false });
			formGroup.parameterIpdReimbName.reset(undefined, { emitEvent: false });

			formGroup.parameterIpdReimbPrice.disable({ emitEvent: false });
			formGroup.parameterIpdReimbName.disable({ emitEvent: false });
		}
	}

	protected parameterOpdReimbPricehanges(data: string, formGroup: PayerCorpPricingItemsForm): void {
  
    const opdPrice = Number(formGroup.parameterOpdPrice.value ?? 0);
    const dataValue = Number(data ?? 0);

    formGroup.parameterOpdReimbPrice.setErrors(dataValue && opdPrice < dataValue ? { custom: true } : null);
		if (
			Number(formGroup.parameterOpdReimbPrice.value ?? this.basePricingForm.value.opdReimbursement ?? 0) !=
				(this.basePricingForm.value.opdReimbursement ?? 0) &&
			this.basePricingForm.value.opdReimbursement
		) {
			this.basePricingForm.controls.opdReimbursement.reset(undefined, {
				emitEvent: false
			});
			this.basePricingForm.controls.opdReimbursement.disable({
				emitEvent: false
			});
			this.basePricingForm.controls.opdCoverChecked.reset(null, {
				emitEvent: false
			});
		}
	}

	protected parameterIpdReimbPricehanges(data: string, formGroup: PayerCorpPricingItemsForm): void {
		const ipdPrice = Number(formGroup.parameterIpdPrice.value ?? 0);
    const dataValue = Number(data ?? 0);

    formGroup.parameterIpdReimbPrice.setErrors(dataValue && ipdPrice < dataValue ? { custom: true } : null);
    
    if (
			Number(formGroup.parameterIpdReimbPrice.value ?? this.basePricingForm.value.ipdReimbursement ?? 0) !=
				(this.basePricingForm.value.ipdReimbursement ?? 0) &&
			this.basePricingForm.value.ipdReimbursement
		) {
			this.basePricingForm.controls.ipdReimbursement.reset(undefined, {
				emitEvent: false
			});
			this.basePricingForm.controls.ipdReimbursement.disable({
				emitEvent: false
			});
			this.basePricingForm.controls.ipdCoverChecked.reset(null, {
				emitEvent: false
			});
		}
	}

	protected setFilterConfig() {
		this.filterConfig = [
			{
				name: FilterEnum.GROUP_SELECT_SEARCH1,
				type: "group_select_search",
				config: {
					inputType: "text",
					isMultiple: true,
					hasPlaceholder: true,
					showCheckbox: true,
					items: [
						{
							id: "company_id",
							displayValue$: this.translocoService.selectTranslate("company_id", {}, "corporateManagement"),
							value: "company_id"
						},
						{
							id: "company_name",
							displayValue$: this.translocoService.selectTranslate("company_name", {}, "corporateManagement"),
							value: "company_id"
						},
						{
							id: "plan_name",
							displayValue$: this.translocoService.selectTranslate("plan_name", {}, "corporateManagement"),
							value: "plan_name"
						},
						{
							id: "plan_code",
							displayValue$: this.translocoService.selectTranslate("plan_code", {}, "corporateManagement"),
							value: "plan_code"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
	}

	private _setupFormBehavior(): void {
		this.basePricingForm.controls.planParameter.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			setTimeout(() => {
				if (this.basePricingForm.value.opdStandardSellingPriceChecked) this.opdStandardSellingPriceChanges(true);
				if (this.basePricingForm.value.ipdStandardSellingPriceChecked) this.ipdStandardSellingPriceChanges(true);

				if (this.basePricingForm.value.opdCoverChecked) {
					this.opdCoverCheckedChanges(true);
				} else {
					this.basePricingForm.controls.opdReimbursement.reset(undefined, {
						emitEvent: false
					});
					this.basePricingForm.controls.opdReimbursement.disable({
						emitEvent: false
					});
				}
        const planParameter = this.basePricingForm.controls.planParameter.value;

        if (planParameter) {
          planParameter.forEach((formGroup: FormGroup) => {
            formGroup.valueChanges.pipe(this.pickUntil()).subscribe(() => {
              if(!this.basePricingForm.value.haveDiscount){

                this.basePricingForm.value.planParameter?.forEach(element => {
                  if(element.controls.parameterOpdPrice.value){
                    element.controls.parameterOpdDC.enable({
                      emitEvent: false
                    });
                  }else{
                    element.controls.parameterOpdDC.reset(undefined,{
                      emitEvent: false
                    })
                    element.controls.parameterOpdDC.disable({
                      emitEvent: false
                    })
                    
                  }
                  if(element.controls.parameterIpdPrice.value){
                    element.controls.parameterIpdDC.enable({
                      emitEvent: false
                    });
                  }
                  else{
                    element.controls.parameterIpdDC.reset(undefined,{
                      emitEvent: false
                    })
                    element.controls.parameterIpdDC.disable({
                      emitEvent: false
                    })
                  }
                  
                });
              }
            });
          });
        }
        


				if (this.basePricingForm.value.ipdCoverChecked) {
					this.ipdCoverCheckedChanges(true);
				} else {
					this.basePricingForm.controls.ipdReimbursement.reset(undefined, {
						emitEvent: false
					});
					this.basePricingForm.controls.ipdReimbursement.disable({
						emitEvent: false
					});
				}
			}, 0);
		});

		this.basePricingForm.controls.opdPrice.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			setTimeout(() => {
				if (this.basePricingForm.value.opdStandardSellingPriceChecked) this.opdStandardSellingPriceChanges(true);
			}, 0);
		});

		this.basePricingForm.controls.ipdPrice.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			setTimeout(() => {
				if (this.basePricingForm.value.ipdStandardSellingPriceChecked) this.ipdStandardSellingPriceChanges(true);
			}, 0);
		});

		this.basePricingForm.controls.opdReimbursement.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			setTimeout(() => {
				if (this.basePricingForm.value.opdCoverChecked) this.opdCoverCheckedChanges(true);
			}, 0);
		});

		this.basePricingForm.controls.ipdReimbursement.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			setTimeout(() => {
				if (this.basePricingForm.value.ipdCoverChecked) this.ipdCoverCheckedChanges(true);
			}, 0);
		});

		this.basePricingForm.controls.discountToggleState?.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			setTimeout(() => {
				if (this.basePricingForm.value.haveDiscount) {
					this.disableDiscount();
				}
			}, 0);
		});

		this.basePricingForm.controls.haveDiscount.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			if (!res) {
				this.basePricingForm.controls.opdDiscountPercent.enable({
					emitEvent: false
				});
				this.basePricingForm.controls.ipdDiscountPercent.enable({
					emitEvent: false
				});

				this.basePricingForm.value.planParameter?.forEach(element => {
          if(element.controls.parameterOpdPrice.value){
            element.controls.parameterOpdDC.enable({
              emitEvent: false
            });
          }
					if(element.controls.parameterIpdPrice.value){
            element.controls.parameterIpdDC.enable({
              emitEvent: false
            });
          }
					
				});
			} else {
				this.disableDiscount();
			}
		});

		this.basePricingForm.controls.opdDiscountPercent.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			if (!isNullOrUndefined(res)) {
				this.basePricingForm.value.planParameter?.forEach(element => {
          if(element.controls.parameterOpdPrice.value){
            element.controls.parameterOpdDC.setValue(res, {
              emitEvent: false
            });
          }
					
				});
			}
		});

		this.basePricingForm.controls.ipdDiscountPercent.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			if (!isNullOrUndefined(res)) {
				this.basePricingForm.value.planParameter?.forEach(element => {
          if(element.controls.parameterIpdPrice.value){
            element.controls.parameterIpdDC.setValue(res, {
              emitEvent: false
            });
          }
					
				});
			}
		});
	}

	disableDiscount() {
		this.basePricingForm.controls.opdDiscountPercent.reset(undefined, {
			emitEvent: false
		});
		this.basePricingForm.controls.opdDiscountPercent.disable({
			emitEvent: false
		});
		this.basePricingForm.controls.ipdDiscountPercent.reset(undefined, {
			emitEvent: false
		});
		this.basePricingForm.controls.ipdDiscountPercent.disable({
			emitEvent: false
		});

		this.basePricingForm.value.planParameter?.forEach(element => {
			element.controls.parameterOpdDC.reset(undefined, {
				emitEvent: false
			});
			element.controls.parameterIpdDC.reset(undefined, {
				emitEvent: false
			});
			element.controls.parameterOpdDC.disable({
				emitEvent: false
			});
			element.controls.parameterIpdDC.disable({
				emitEvent: false
			});
		});
	}
}
