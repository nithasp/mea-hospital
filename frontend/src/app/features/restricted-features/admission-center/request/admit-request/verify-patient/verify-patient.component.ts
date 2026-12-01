import { AfterViewInit, Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute, Params } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { BreadcrumbV2Helper } from '@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper';
import { TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { AdmitRequestWrapperService } from '@shared/services/local-services/wrapper/admit-request-wrapper.service';

@Component({
  selector: 'app-verify-patient',
  templateUrl: './verify-patient.component.html',
  styleUrls: ['./verify-patient.component.scss']
})
export class VerifyPatientComponent implements OnInit, AfterViewInit {

  public patientId: string;
  public admitId: string;
  public isLoading: boolean;
  constructor (	
    private translocoService: TranslocoService,
    private router: Router,
    private activatedRoute:ActivatedRoute,
    private breadcrumbV2: BreadcrumbV2Helper,
    private utilityService: UtilityService,
    private admitRequestWrapperService: AdmitRequestWrapperService,
  ){}

  ngOnInit(): void {
      this.activatedRoute.params.subscribe((params) => {
         this.patientId = params['patientId'];
         this.admitId = params['admitId'];
      })

  }

  ngAfterViewInit() {
		setTimeout(() => {
			this.setBreadcrumbV2();
		}, TABLE_LOAD_DELAY);
	}

  public stepper = [{
    step: 1,
    stepLabel$: this.translocoService.selectTranslate("verify_patient", {}, "admissionCenter"),
    url: "verify-patient",
    isActive: true,
    id: "verifyPatient"
  },
  {
    step: 2,
    stepLabel$: this.translocoService.selectTranslate("book_bed", {}, "admissionCenter"),
    url: "book-bed",
    id: "book_bed"
  }]
  
  verifyPatient(){
    this.isLoading = true;

    this.admitRequestWrapperService.verifyPatient(Number(this.admitId)).subscribe({
      next:() =>{
        const successMsg =  this.translocoService.translate("patient_verified_successfully", {}, "admissionCenter")
        this.router.navigateByUrl(`admission-center/request/admit-request/book-bed/${this.patientId}/${this.admitId}`);
        this.utilityService.showSnackBarCloseLabel(successMsg);
      },  
      error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data),
      complete: () => this.isLoading = false
    })
  }

  cancelVerify(){
    this.router.navigateByUrl(`admission-center/request/admit-request/pending`)
  }

  private setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("admit_request", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("admission_center", {}, "breadcrumb"),
					url: "/corporate-management/patient-billing-code"
				},
				{
					label: this.translocoService.selectTranslate("admit_request", {}, "breadcrumb"),
					url: "/corporate-management/patient-billing-code"
				}
			]
		});
	}


}
