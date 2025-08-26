import { Component } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { ActivatedRoute, NavigationStart, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import {
	CorpNutritionIngredientItemForm,
	CorpNutritionIngredientItemFormModel,
	CorpNutritionItemForm,
	CorpNutritionItemFormModel
} from "@shared/models/forms/corp-nutrition-item.form";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { NutritionItemWrapperService } from "@shared/services/local-services/wrapper/corp-nutrition-item-wrapper.service";
import { CorpNutritionItemPayload } from "@shared/models/payload/corp-nutrition-item.payload";
import { IChipInputs } from "@ui/chips/chips.interfaces";
import { CatalogNutritionStateService } from "@shared/services/local-services/state/catalog-nutrition-state-service";
import { CatalogPricingStateService } from "@shared/services/local-services/state/catalog-pricing-state.service";
import { finalize, of, switchMap, tap } from "rxjs";
import { BaseComponent } from "@shared/components/base/base.component";
import { ConfirmationGuard } from "@shared/guards/confirmation.guard";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";

@Component({
	selector: "app-nutrition-create",
	templateUrl: "./nutrition-create.component.html",
	styleUrls: ["./nutrition-create.component.scss"]
})
export class NutritionCreateComponent extends BaseComponent {
	public basicInfoFormGroup: FormGroup<CorpNutritionItemForm>;
	public fg: FormGroup<CorpNutritionIngredientItemForm>;
	public nutritionItemId: number;
	public updatedByName?: string;
	public updatedAt?: string;
	public tableFormData: any[] = [];
	public keyWords: IChipInputs[] = [];
	public isSaved: boolean;
	public icon: string;
	public title: string;
	public description: string;
	public saveButtonIcon: string;
	public nextRoute: string;
  public isSaving=false;

	constructor(
		private fb: FormBuilder,
		private NutritionItemService: NutritionItemWrapperService,
		private utilityService: UtilityService,
		private activateRoute: ActivatedRoute,
		private catalogPricingStateService: CatalogPricingStateService,
		private catalogNutritionStateService: CatalogNutritionStateService,
		private formService: FormService,
		private translocoService: TranslocoService,
		private breadcrumpV2: BreadcrumbV2Helper,
		private router: Router,
		private sharedWrapperService: SharedWrapperService,
		private _confirmationGuard: ConfirmationGuard
	) {
		super();

		this._confirmationGuard.component = this;

		this.router.events.pipe(this.pickUntil()).subscribe(res => {
			if (res instanceof NavigationStart) this.nextRoute = res.url;
		});
	}

	ngOnInit(): void {
		this.activateRoute.params.pipe(this.pickUntil()).subscribe((params: any) => {
			this.nutritionItemId = params.id;
		});
		this.initializeForm();
	}

	get isEdit() {
		return Boolean(this.nutritionItemId);
	}

	initializeForm() {
		this.basicInfoFormGroup = this.fb.group<CorpNutritionItemForm>(new CorpNutritionItemForm());
		this.keyWords = [];
		if (this.catalogPricingStateService.currentItemFormDataValue) {
			this.basicInfoFormGroup.patchValue(this.catalogPricingStateService.currentItemFormDataValue.value);
			(
				this.catalogPricingStateService.currentItemFormDataValue.value as CorpNutritionItemFormModel
			).nutrition_item_ingredient_list.map(item => {
				const fg = this.fb.group<CorpNutritionIngredientItemForm>(new CorpNutritionIngredientItemForm());
				fg.patchValue(item);
				this.basicInfoFormGroup.controls.nutrition_item_ingredient_list.push(fg);
			});
			this.catalogPricingStateService.setItemFormData(this.basicInfoFormGroup);
		} else if (this.nutritionItemId) {
			this.NutritionItemService.getNutritionItemById(this.nutritionItemId).pipe(this.pickFirstOrUntil()).subscribe({
				next: response => {
					response.search_keyword?.map((keywords: string) => {
						this.keyWords.push({
							id: keywords,
							value: keywords
						});
					});

					this.updatedAt = response.updated_at;
					this.updatedByName = response.updated_by_name;
					const mappedData = CorpNutritionItemFormModel.mapFromViewModel(response);
					this.basicInfoFormGroup.patchValue(mappedData);
					if (response.ingredient_list && response.ingredient_list.length) {
						response.ingredient_list.map((row: any) => {
							let fg: FormGroup<CorpNutritionIngredientItemForm>;
							fg = this.fb.group<CorpNutritionIngredientItemForm>(new CorpNutritionIngredientItemForm());
							const mappedData = CorpNutritionIngredientItemFormModel.mapFromViewModel(row);
							fg.patchValue({ ...mappedData });
							this.basicInfoFormGroup.controls.nutrition_item_ingredient_list.push(fg);
						});
					}
					this.formService.setInitialFormValue(mappedData);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
		}
	}

	public hasChanges(): boolean {
		return this.nextRoute ? !this.basicInfoFormGroup.dirty : false;
	}

	public saveChanges() {
		return this.onSubmitNutritionItem(true);
	}

	public get customCondition$() {
		return this.nutritionItemId
			? undefined
			: of(true).pipe(
					switchMap(() =>
						this.nextRoute ===
						`/${MAIN_MENU_ROUTES.corporateManagement}/${SUB_MENU_ROUTES.nutritionMealCatalog}/nutrition-item/pricing`
							? of(this.basicInfoFormGroup.valid)
							: of(true)
					),
					tap(() => {
						if (this.basicInfoFormGroup.invalid) {
							this.basicInfoFormGroup.markAllAsTouched();
							this.utilityService.scrollToError();
						}
					})
			  );
	}

	onSubmitNutritionItem(isReturn: boolean = false) {
		this.basicInfoFormGroup.markAllAsTouched();
		if (this.basicInfoFormGroup.invalid) {
			return;
		}
		const payload: any = CorpNutritionItemPayload.mapFromFormModel(
			this.basicInfoFormGroup.getRawValue() as CorpNutritionItemFormModel
		);

		if (payload.nutrition_item_ingredient_list.length) {
			let finalIngredientList: any = payload.nutrition_item_ingredient_list.filter(
				(ingredientData: any) => ingredientData.ingredient_id != null
			);
			payload.nutrition_item_ingredient_list = finalIngredientList;
		}
		if (isReturn) {
			return this.updateNutritionItem(payload);
		}
		if (!this.nutritionItemId) {
			this.addNutritionItem();
		} else {
			this.updateNutritionItem(payload);
		}
	}

	private addNutritionItem() {
		this.router.navigate([`/corporate-management/nutrition-meal-catalog/nutrition-item/pricing`]);

		// if (this.catalogPricingStateService.basePricingFormDataValue?.valid) {
		// 	this.NutritionItemService.createItem(
		// 		this.basicInfoFormGroup,
		// 		this.catalogPricingStateService.basePricingFormDataValue
		// 	)
		// 		.pipe(
		// 			this.pickFirstOrUntil(),
		// 			tap({
		// 				next: res => {
		// 					const successMessage = this.translocoService.translate(
		// 						"nutrition_item_create_successfully",
		// 						{},
		// 						"corpCatalogMaster"
		// 					);

		// 					this.router.navigate(["../../"], {
		// 						relativeTo: this.activateRoute
		// 					});

		// 					this.utilityService.showSnackBarCloseLabel(successMessage);
		// 				},
		// 				error: err => {
		// 					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
		// 				}
		// 			})
		// 		)
		// 		.subscribe();
		// } else {
		// 	this.router.navigate([`/corporate-management/nutrition-meal-catalog/nutrition-item/pricing`]);
		// }
	}

	updateNutritionItem(payload: CorpNutritionItemPayload) {
		this.NutritionItemService.updateNutritionItem(this.nutritionItemId, payload)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
          this.isSaved=true;
					const successMessage = this.translocoService.translate(
						"nutrition_item_updated_successfully",
						{},
						"corpCatalogMaster"
					);
					this.router.navigate([`/corporate-management/nutrition-meal-catalog/nutrition-item`]);
					this.utilityService.showSnackBarCloseLabel(successMessage);
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	override ngOnDestroy(): void {
		super.ngOnDestroy();
		this.catalogPricingStateService.setItemFormData(this.basicInfoFormGroup);
	}
}
