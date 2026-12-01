import { Injectable } from "@angular/core";
import { CorpMedicalPackageItemHttpService } from "../http/corp-medical-package-catalog-http.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { BehaviorSubject, Observable, map, switchMap } from "rxjs";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { CorpMedicalPackageItemViewModel } from "@shared/models/view/corp-medical-package-item.view";
import { CorpCatalogAlertConditionPayload } from "@shared/models/payload/corp-catalog-alert-condition-payload";
import { CorpMedicalPackageItemForm, CorpMedicalPackageItemFormModel } from "@shared/models/forms/corp-medical-package-item.form";
import { FormGroup } from "@angular/forms";
import { CorpCatalogPricingForm } from "@shared/models/forms/corp-catalog-pricing.form";
import { CorpMedicalPackageItemPayload } from "@shared/models/payload/corp-medical-package-item.payload";
import { CorpCatalogPricingPayload } from "@shared/models/payload/corp-catalog-pricing.payload";
import { CatalogMasterStateService } from "../state/catalog-master-state.service";
import { formatDate } from "@shared/functions";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Injectable({ providedIn: "root" })
export class CorpMedicalPackageItemWrapperService {

  
	constructor(
		private medicalPackageItemHttpService: CorpMedicalPackageItemHttpService,
		private sharedWrapperService: SharedWrapperService,
		private autocompleteService: AutocompleteService,
    private catalogMasterStateService: CatalogMasterStateService
	) {}

  getAllMedicalPackageItemList(filters: ICommonFiltersV2): Observable<IDataV2<CorpMedicalPackageItemViewModel>> {
		return this.medicalPackageItemHttpService.getAllMedicalPackageItemList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => CorpMedicalPackageItemViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

  getMedicalPackageListAutoComplete(
		filters: ICommonFiltersV2
	): Observable<AutoCompleteOption<CorpMedicalPackageItemViewModel>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<CorpMedicalPackageItemViewModel>(
			this.getAllMedicalPackageItemList(filters),
			item => AutoCompleteOption.mapData<CorpMedicalPackageItemViewModel>(item, ["id"], ["package_name"], ["package_name_th"])
		);
	}

  getMedicalPackageItemById(pacakgeItemId: number): Observable<CorpMedicalPackageItemViewModel> {
		return this.medicalPackageItemHttpService
			.getMedicalPackageItemById(pacakgeItemId)
			.pipe(map(response => CorpMedicalPackageItemViewModel.mapFromHttpModel(response)));
	}

  addMedicalPackageItem(payload: any): Observable<number> {
		return this.medicalPackageItemHttpService.addMedicalPackageItem(payload);
	}

	updateMedicalPackageItem(packageItemId: number, payload: any): Observable<IBaseV2<string>> {
		return this.medicalPackageItemHttpService.updateMedicalPackageItem(packageItemId, payload);
	}

  createItem(
		itemForm: FormGroup<CorpMedicalPackageItemForm>,
		pricingForm: FormGroup<CorpCatalogPricingForm>
	): Observable<number> {
		const itemPayload:any ={ ...itemForm.getRawValue()};
    itemPayload['description_th'] =  itemPayload['description_th'] ? itemPayload['description_th'] : ''
    const mapItems = (items: any[], idKey: string, quantityKey: string, priceKey: string, itemTypeKey: string, itemId: string) => {
      return items.map(item => {
          const mappedObj = {
          [idKey]: item[itemId],
          package_quantity: item[quantityKey] ?? 1,
          price: item[priceKey],
          order_type: idKey.charAt(0).toUpperCase() + idKey.slice(1),
          id: item.id,
          unit: item.unit
        }
      
        if(!item.id){
          delete mappedObj.id;
        }
        return mappedObj;
      });
    };
    const medical_package_items = [
      {
        id: null,
        lab: mapItems(this.catalogMasterStateService.currentItemFormData?.value?.lab?.items || [], 'lab', 'lab_item_quantity', 'lab_item_unit_price', 'lab_item_type', 'lab_item_id'),
        radiology: mapItems(this.catalogMasterStateService.currentItemFormData?.value?.radiology?.items || [], 'radiology', 'radiology_item_quantity', 'radiology_item_unit_price', 'radiology_item_type', "radiology_id"),
        service: mapItems(this.catalogMasterStateService.currentItemFormData?.value?.procedure?.items || [], 'service', 'item_quantity', 'price', 'procedure_item_type', 'procedure_id'),
        supply: mapItems(this.catalogMasterStateService.currentItemFormData?.value?.supply?.items || [], 'supply', 'supply_quantity', 'price', 'supply_item_type', 'supply_master'),
        nutrition: mapItems(this.catalogMasterStateService.currentItemFormData?.value?.nutrition?.items || [], 'nutrition_item_id', 'quantity', 'nutrition_unit_price', 'nutrition_item_type', 'lab_item_id'),
        medications: mapItems(this.catalogMasterStateService.currentItemFormData?.value?.medication?.items || [], 'medication', 'medication_item_quantity', 'medication_item_price', 'medication_item_type', 'drug_item_id'),
        custom: (this.catalogMasterStateService.currentItemFormData?.value?.custom?.items || []).map((item:any) => ({
          custom: item?.item_id,
          package_quantity: null,
          unit: null,
          price: null,
          order_type: 'Custom'
        }))
      }
    ];
    itemPayload.active_date = itemPayload?.active_date ? formatDate(itemPayload?.active_date as string, "DD-MM-YYYY") : null;
    itemPayload.is_custom = (itemPayload?.is_custom === 1) ? true : false
    itemPayload['medical_package_items'] = medical_package_items;
    itemPayload.order_notification_status = itemPayload.order_notification_status ? 1 : 0;
    itemPayload.check_history_status = itemPayload.check_history_status ? 1 : 0;
    if(itemPayload['search_keyword'].length > 0){
      itemPayload['search_keyword'] = itemPayload.search_keyword.toString() 
    }
		const basePricingPayload: CorpCatalogPricingPayload = CorpCatalogPricingPayload.mapFromFormModel(pricingForm.value);
		return this.addMedicalPackageItem(itemPayload).pipe(
			switchMap(res => {
				basePricingPayload.catalog_item_id = res!;

				return this.createPricing(basePricingPayload).pipe(map(() => res!));
			})
		);
	}

  createPricing(payload: CorpCatalogPricingPayload): Observable<string> {
		return this.medicalPackageItemHttpService.createPricing(payload);
	}

	updatePricing(id: number, payload: CorpCatalogPricingPayload): Observable<any> {
		return this.medicalPackageItemHttpService.updatePricing(id, payload);
	}
}