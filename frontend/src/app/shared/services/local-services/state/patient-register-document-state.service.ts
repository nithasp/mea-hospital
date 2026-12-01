import { BehaviorSubject, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { PatientDocumentFormModel } from "@shared/models/forms/patient.form";

@Injectable({ providedIn: "root" })
export class PatientRegisterDocumentStateService {
  private DataSubject = new BehaviorSubject<PatientDocumentFormModel | null>(null);
  formData$: Observable<any> = this.DataSubject.asObservable();

  constructor() { }

  setData(data: PatientDocumentFormModel | any) {
    this.DataSubject.next(data);    
  }

  getData(): Observable<any> {
    return this.formData$;
  }
}
