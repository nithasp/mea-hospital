import { CommonModule, TitleCasePipe } from '@angular/common';
import { Component, Inject, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatMenuModule } from '@angular/material/menu';
import { ActivatedRoute } from '@angular/router';
import { HeaderModule } from '@layout/header/header.module';
import { PageLayoutsModule } from '@layout/page-layouts/page-layouts.module';
import { PageModule } from '@layout/page/page.module';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { BreadcrumbV2Component } from '@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component';
import { ErrorHandlerComponent } from '@shared/components/wrapper/error-handler/error-handler.component';
import { FileUploadV2Component } from '@shared/components/wrapper/file-upload v2/file-upload-v2.component';
import { FileUploadGalleryComponent } from '@shared/components/wrapper/file-upload-gallery/file-upload-gallery.component';
import { FiltersComboComponent } from '@shared/components/wrapper/filters-combo/filters-combo.component';
import { InnerSideMenuComponent } from '@shared/components/wrapper/inner-side-menu/inner-side-menu.component';
import { PageFiltersComponent } from '@shared/components/wrapper/page-filters/page-filters.component';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { BlockInfoComponent } from '@ui/blocks/block-info/block-info.component';
import { ButtonComponent } from '@ui/button/button.component';
import { CardInnerComponent } from '@ui/cards/card-inner/card-inner.component';
import { CardComponent } from '@ui/cards/card/card.component';
import { ChipComponent } from '@ui/chips/chip/chip.component';
import { InputChipsComponent } from '@ui/chips/input-chips/input-chips.component';
import { InputDateComponent } from '@ui/controls/input-date/input-date.component';
import { InputSlideToggleComponent } from '@ui/controls/input-slide-toggle/input-slide-toggle.component';
import { InputTextComponent } from '@ui/controls/input-text/input-text.component';
import { InputTextareaComponent } from '@ui/controls/input-textarea/input-textarea.component';
import { SelectComponent } from '@ui/controls/select/select.component';
import { IconComponent } from '@ui/icon/icon.component';
import { PopoverModule } from '@ui/popover/popover.module';
import { GenericTableModule } from '@ui/tables/generic-table/generic-table.module';
import { TabLinksModule } from '@ui/tabs/tab-links/tab-links.module';
import { TextBadgeComponent } from '@ui/text/text-badge/text-badge.component';
import { TextInfoComponent } from '@ui/text/text-info/text-info.component';
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IInventoryMasterContactPerson } from '@shared/models/interfaces/http/IInventoryMasterContactPerson';
import { InventoryMasterContactPersonViewModel } from '@shared/models/view/inventory-master-contact-person.view';
import { FileUploadComponent } from "../../../../../../shared/components/wrapper/file-upload/file-upload.component";
import { InputCheckboxComponent } from "../../../../../../ui/controls/input-checkbox/input-checkbox.component";
import { ICommonFilters } from '@shared/models/interfaces/base/IFilters';
import { AutocompleteService } from '@shared/services/global-services/base/autocomplete.service';
import { MasterDataEnum } from '@shared/enums/master-data.enum';
import { TranslationLanguageEnum } from '@shared/enums/translation-language.enum';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { PatientListModule } from "../../../../registration/patient-list/patient-list.module";
import { InventoryMasterSupplierManagementContactPersonForm, InventoryMasterSupplierManagementContactPersonFormModel } from '@shared/models/forms/inventory-master-supplier-management-contact-person.form';
import { PatientContactDetailViewModel, PatientContactNumbersViewModel } from '@shared/models/view/patient.view';
import { UploadImageEnum } from '@shared/enums/upload-file.enum';
import { ContactMobileNumbersFormComponent } from 'src/app/features/restricted-features/registration/patient-list/register-patient/contact-information-form/contact-mobile-numbers-form/contact-mobile-numbers-form.component';
import { MasterDataService } from '@shared/services/global-services/http/master-data.service';
import { InventoryMasterSupplierManagementContactPersonPayload } from '@shared/models/payload/inventory-master-supplier-management-contact-person.payload';
import { InventoryMasterSupplierManagementWrapperServices } from '@shared/services/local-services/wrapper/inventory-master-supplier-management-wrapper.service';
import { finalize } from 'rxjs';
import { CorpPharmacyCatalogWrapperService } from '@shared/services/local-services/wrapper/corp-pharmacy-catalog-wrapper.servic';
import { CorpPharmacyCatalogHttpService } from '@shared/services/local-services/http/corp-pharmacy-catalog-http.service';
import { SharedWrapperService } from '@shared/services/global-services/wrapper/shared-wrapper.service';
import { EnumTypesApiEnum } from '@shared/enums/enum-types-api.enum';
import { AvatarComponent } from "../../../../../../ui/avatar/avatar.component";
import { DialogBasicWrapperComponent } from 'src/app/features/design-system/modal-demo/dialog-demo-wrapper/dialog-wrapper-demo.component';
import { getCurrentDateTime } from '@shared/functions';
import { TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { MatSlideToggleChange } from '@angular/material/slide-toggle';

@Component({
  selector: "app-contact-person",
  standalone: true,
  providers:[
    MasterDataService,
    CorpPharmacyCatalogWrapperService,
    CorpPharmacyCatalogHttpService,
    SharedWrapperService
  ],

  imports: [
    CommonModule,
    PageLayoutsModule,
    HeaderModule,
    BreadcrumbV2Component,
    PageModule,
    TabLinksModule,
    InnerSideMenuComponent,
    TranslocoModule,
    ErrorHandlerComponent,
    BlockInfoComponent,
    PageFiltersComponent,
    ButtonComponent,
    IconComponent,
    GenericTableModule,
    MatMenuModule,
    FiltersComboComponent,
    InputSlideToggleComponent,
    TitleCasePipe,
    ChipComponent,
    SelectComponent,
    TextInfoComponent,
    InputChipsComponent,
    PopoverModule,
    CardComponent,
    CardInnerComponent,
    InputDateComponent,
    InputTextareaComponent,
    InputTextComponent,
    FileUploadGalleryComponent,
    FileUploadV2Component,
    TextBadgeComponent,
    DialogComponent,
    FileUploadComponent,
    InputCheckboxComponent,
    PatientListModule,
    AvatarComponent
],
  templateUrl: './contact-person.component.html',
  styleUrls: ['./contact-person.component.scss'],
})


export class ContactPersonComponent extends BaseComponent implements OnInit {
  public isLoading:boolean = false;
  public isEdit:boolean = false;
  public isEditImage:boolean = false;
  public isRemoveImage:boolean = false;
  public isViewOnly:boolean = false;
  public genderTypes:any;
  public phoneTypes:any;
  public deleteContactInfoEmit:any = null ;
  public contactPersonList : InventoryMasterContactPersonViewModel;
  public contactForm: FormGroup<InventoryMasterSupplierManagementContactPersonForm>;
  public patientContactDetails?: PatientContactNumbersViewModel[] = [];
  public uploadDocumentEnum = UploadImageEnum;
  @ViewChild("contactMobileNumbersFormComponentRef")
	contactMobileNumbersFormComponentRef: ContactMobileNumbersFormComponent;
  public todayDate = getCurrentDateTime();

  constructor(
		private activatedRoute: ActivatedRoute,
		private translocoService: TranslocoService,
    private masterDataService: MasterDataService,
		private matDialogRef: MatDialogRef<ContactPersonComponent>,
		private utilityService: UtilityService,
    private sharedWrapperService: SharedWrapperService,
    private inventoryMasterSupplierManagementWrapperServices: InventoryMasterSupplierManagementWrapperServices,
		private corpPharmacyCatalogService: CorpPharmacyCatalogWrapperService,
    private matDialog: MatDialog,
		private fb: FormBuilder,
		@Inject(MAT_DIALOG_DATA) public data: {
      isMode:string;
      rowData:any;
      vendor_id:number;
      supplier_id:number;
    },
    private autocompleteService: AutocompleteService
	) {
		super();
	}

  ngOnInit(): void {
    // if(this.data?.isMode === 'view') this.isEditImage = true;
    if(this.data?.isMode === 'edit') this.isEdit = true;
    if(this.data?.isMode === 'create') this.isEdit = false,this.isEditImage = false;
    this.getMasterTypes();
    this.getPhoneType();
    this.initializeForm();
  }

  initialsThai = (pageConfig: ICommonFilters, search: string) => {
		// const initialId = this.basicDetailFormGroup.controls.initialsId.value;
		// pageConfig.q.selectedIdOnTop = initialId ? [initialId] : [];
    pageConfig.q.selectedIdOnTop = [];
		// const searchTitle =
		// 	this.currentNIDCardData && this.currentNIDCardData.title_th ? this.currentNIDCardData.title_th : search;
    const searchTitle = search;
		pageConfig.q.searches = { ...pageConfig.q.searches, title: searchTitle };

		return this.autocompleteService.getMasterType(
			MasterDataEnum.INITIALS,
			pageConfig,
			"all",
			TranslationLanguageEnum.THAI,
			true
		);
	};

  setInitials(initials: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>, isThai: boolean = true) {}

  public initializeForm() {
		this.contactForm = this.fb.group<InventoryMasterSupplierManagementContactPersonForm>(
			new InventoryMasterSupplierManagementContactPersonForm()
		);

    if(this.isEdit || this.data?.isMode === 'view'){
      let patchData = this.data.rowData;
      this.contactForm.patchValue(patchData);
      this.contactForm.controls.gender.setValue(patchData?.gender);
      this.contactForm.controls.imagePath.setValue(this.data?.rowData?.profile_image);
      if (this.data.rowData.contact_info.length > 0) {
        const keyMappings: any = {
          phone_number: 'phoneWithCountryCode',
          phone_type: 'phoneType',
          phone_extension: 'phoneNumberExtension',
          primary_contact_info: 'isPriorityContact'
        };
        this.data.rowData.contact_info.forEach((ele: any) => {
          Object.keys(keyMappings).forEach(key => {
            if (ele?.[key] !== undefined) {
              const newKey = keyMappings[key];
              ele[newKey] = key === 'primary_contact_info' ? (ele[key] ? 1 : 0) : ele[key];
              //if (key === 'phone_type') ele[newKey] = ele[key];
              delete ele[key];
            }
          });
          this.patientContactDetails?.push(ele);
        });
      }      
    } else{
      this.contactForm.controls.is_active.setValue(1);
    }

    if(this.data?.isMode === 'edit' || this.data?.isMode === 'view')this.data.rowData?.profile_image === null ? this.isEditImage = false : this.isEditImage = true;
    this.data.vendor_id ? this.contactForm.controls.vendor_id.setValue(this.data.vendor_id) : null;
    this.data.supplier_id ? this.contactForm.controls.supplier_id.setValue(this.data.supplier_id) : null;
    this.contactForm.updateValueAndValidity();
    setTimeout(() => {
      if(this.data?.isMode === 'view') this.isViewOnly = true;
    }, 100);
	}

  get startDate(){
    return this.contactForm.controls.start_date.value;
  }

  getContactInfo(event:any){
    this.contactForm.controls.contact_info.setValue(event)
    this.contactForm.updateValueAndValidity();
  }

  private getMasterTypes() {
      this.sharedWrapperService
			.getEnumType({
				enum_type: EnumTypesApiEnum.GENDER
			})
			.pipe(
				finalize(() => {
					
				})
        
			).subscribe({
        next: response => {
          let contenItems: any[] = [];
          response.forEach((item: any) => {
            contenItems.push({
              value: item.value,
              id: item.id,
              data: item
            });
          });
          this.genderTypes = contenItems?? [];
        }
      })
  }

  private getPhoneType() {
    this.sharedWrapperService
    .getEnumType({
      enum_type: EnumTypesApiEnum.PHONE_TYPE
    })
    .pipe(
      finalize(() => {
        
      })
      
    ).subscribe({
      next: response => {
        let contenItems: any[] = [];
        response.forEach((item: any) => {
          contenItems.push({
            value: item.value,
            id: item.id,
            data: item
          });
        });
        this.phoneTypes = contenItems?? [];
      }
    })
}


  onSave(){
    if (this.contactForm.invalid) {
			this.contactForm.markAllAsTouched();
		}
    else{
      //this.isRemoveImage === true ? this.fileRemoved(this.data?.rowData?.profile_image?.id) : null;
      let payload = InventoryMasterSupplierManagementContactPersonPayload.mapFromFormModel(this.contactForm.getRawValue())
      this.saveContactPerson(payload);
    }
  }

  public saveContactPerson(payload:any){
    this.isLoading = true;
    this.inventoryMasterSupplierManagementWrapperServices
      .saveInventoryMasterContactPerson(payload)
      .pipe(
        this.pickFirstOrUntil(),
        finalize(() => (this.isLoading = false))
      )
      .subscribe({
        next: response => {          
             this.utilityService.showSnackBarCloseLabel(response.toString());
             this.matDialogRef.close(true);
        },
        error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)         
      });     
  }

  public fileRemoved(imageId: string | any) {
		this.corpPharmacyCatalogService.deleteDocument(imageId).pipe(this.pickFirstOrUntil()).subscribe({
			next: () => {
        this.contactForm.controls.profile_image.setValue(0);
        this.contactForm.updateValueAndValidity();
			},
			error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
		});
		this.contactForm.controls.profile_image.reset();
	}

  onClose() {
		this.matDialogRef.close(true);
	}

  public editImage(id:any) {
    this.isRemoveImage = false;
    const dialogRef = this.matDialog.open(DialogBasicWrapperComponent, {
      autoFocus: false,
      width: "px"
    });
    dialogRef.componentInstance.description = this.translocoService.translate(
      "delete_the_image",
      {},
      "inventoryMasterSupplier"
    );
    dialogRef.componentInstance.title = this.translocoService.translate("edit_Cp_Img", {}, "inventoryMasterSupplier");
    dialogRef
      .afterClosed()
      .pipe(this.pickFirstOrUntil())
      .subscribe({
        next: (response) => {
          if (response === 'delete') {
           this.deleteContactPersonImage(this.data?.rowData?.id);
           this.isRemoveImage = true;
           this.isEditImage = false;
          }
        }
      });
  }

  public deleteContactInfo(data:any){
    this.inventoryMasterSupplierManagementWrapperServices
					.deleteContactPersonInfo(data).pipe(this.pickFirstOrUntil()).subscribe({
            next: (response) => {
              if (response) {
                this.utilityService.showSnackBarCloseLabel(response.toString());
                this.deleteContactInfoEmit = true;
              }
            },
            error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
          });
    
  }

  public deleteContactPersonImage(id:number){
    this.inventoryMasterSupplierManagementWrapperServices
					.deleteContactPersonImage(id).pipe(this.pickFirstOrUntil()).subscribe({
            next: (response) => {
              if (response) {
                this.utilityService.showSnackBarCloseLabel(response.toString());
              }
            },
            error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
          });
    
  }

  public showItemToggle(event: MatSlideToggleChange) {
    if(event.checked) {
      this.contactForm.controls.is_active.setValue(1);
    }
    else{
      this.contactForm.controls.is_active.setValue(0);
    }
    this.contactForm.updateValueAndValidity();
  }

}
