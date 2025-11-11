'use client';

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { visaDocumentTemplates, VisaDocumentChecklistItem } from "@/lib/visa-document-templates";
import { DocumentState, DocumentStatus, DocumentVersion } from "@/app/students/[studentId]/page";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger, DialogClose } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { History, ThumbsUp, ThumbsDown, UploadCloud, File as FileIcon, X } from "lucide-react";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";

interface VisaDocumentChecklistProps {
  studentCountry: string;
}

export function VisaDocumentChecklist({ studentCountry }: VisaDocumentChecklistProps) {
  const checklist = visaDocumentTemplates.find(t => t.country === studentCountry);

  const initialDocStates = checklist?.items.reduce((acc, item) => {
      acc[item.id] = { versions: [] };
      return acc;
  }, {} as Record<string, DocumentState>) || {};

  const [documentStates, setDocumentStates] = useState<Record<string, DocumentState>>(initialDocStates);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadingDoc, setUploadingDoc] = useState<VisaDocumentChecklistItem | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [verifyingDoc, setVerifyingDoc] = useState<{ docId: string; version: number } | null>(null);
  const [historyDoc, setHistoryDoc] = useState<VisaDocumentChecklistItem | null>(null);

  const user = { displayName: 'Consultant' }; // Mock user

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
        setSelectedFile(e.target.files[0]);
    }
  }

  const handleUpload = () => {
    if (selectedFile && uploadingDoc) {
        const currentState = documentStates[uploadingDoc.id];
        const newVersionNumber = (currentState.versions[currentState.versions.length - 1]?.version || 0) + 1;
        
        const docTypeFormatted = uploadingDoc.name.replace(/\s+/g, '');
        const dateFormatted = new Date().toISOString().slice(0, 10).replace(/-/g, '');
        const extension = selectedFile.name.split('.').pop();
        const newFileName = `VISA_STU1_${docTypeFormatted}_${dateFormatted}_v${newVersionNumber}.${extension}`;

        const newVersion: DocumentVersion = {
            version: newVersionNumber,
            status: 'Uploaded - Pending Verification',
            fileName: newFileName,
            fileSize: selectedFile.size,
            uploadDate: new Date().toLocaleDateString(),
            uploadedBy: user.displayName
        };

        setDocumentStates(prev => ({
            ...prev,
            [uploadingDoc.id]: {
                versions: [...prev[uploadingDoc.id].versions, newVersion],
            }
        }));

        setSelectedFile(null);
        setUploadingDoc(null);
    }
  }
  
  const getStatusBadge = (status: DocumentStatus) => {
    const styles: Record<DocumentStatus, string> = {
        "Not Uploaded": "bg-gray-100 text-gray-800",
        "Uploaded - Pending Verification": "bg-yellow-100 text-yellow-800",
        "Verified": "bg-green-100 text-green-800",
        "Rejected": "bg-red-100 text-red-800",
        "Expired": "bg-orange-100 text-orange-800",
    };
    return <Badge className={`${styles[status]} hover:${styles[status]}`}>{status}</Badge>;
  }

  const handleVerification = (docId: string, version: number, newStatus: "Verified" | "Rejected") => {
    setDocumentStates(prev => {
        const docState = prev[docId];
        const updatedVersions = docState.versions.map(v => {
            if (v.version === version) {
                const updatedVersion = { ...v, status: newStatus as DocumentStatus };
                if (newStatus === "Rejected") {
                    updatedVersion.rejectionReason = rejectionReason;
                }
                return updatedVersion;
            }
            return v;
        });
        return {
            ...prev,
            [docId]: { ...docState, versions: updatedVersions }
        };
    });
    setRejectionReason("");
    setVerifyingDoc(null);
  };

  if (!checklist || checklist.items.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Visa Document Checklist</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">No visa document checklist available for {studentCountry}.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Visa Document Checklist</CardTitle>
        <CardDescription>Required documents for visa application to {studentCountry}.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {checklist.items.map(item => {
          const docState = documentStates[item.id];
          const latestVersion = docState?.versions[docState.versions.length - 1];
          const status = latestVersion?.status || "Not Uploaded";

          return (
            <Dialog key={item.id} onOpenChange={(isOpen) => {
                if (!isOpen) {
                    setVerifyingDoc(null);
                    setHistoryDoc(null);
                    setUploadingDoc(null);
                }
            }}>
              <div className="flex justify-between items-center p-3 rounded-md border bg-card">
                <div>
                  <p className="font-medium">{item.name}</p>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                  {latestVersion && (
                    <div className="text-xs text-muted-foreground mt-1 space-y-1">
                      <p><span className="font-medium text-primary">{latestVersion.fileName}</span> (v{latestVersion.version})</p>
                      <p>Uploaded by {latestVersion.uploadedBy} on {latestVersion.uploadDate}</p>
                      {latestVersion.status === "Rejected" && latestVersion.rejectionReason && (
                        <p className="text-red-500">Reason: {latestVersion.rejectionReason}</p>
                      )}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {getStatusBadge(status)}
                  {docState?.versions.length > 0 && (
                     <DialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setHistoryDoc(item)}>
                            <History className="h-4 w-4" />
                        </Button>
                    </DialogTrigger>
                  )}
                  {status === "Uploaded - Pending Verification" && latestVersion && (
                    <>
                      <Button variant="outline" size="sm" className="h-8 border-green-500 text-green-500 hover:bg-green-50 hover:text-green-600" onClick={() => handleVerification(item.id, latestVersion!.version, "Verified")}>
                        <ThumbsUp className="mr-2 h-4 w-4" /> Verify
                      </Button>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm" className="h-8 border-red-500 text-red-500 hover:bg-red-50 hover:text-red-600" onClick={() => setVerifyingDoc({ docId: item.id, version: latestVersion!.version })}>
                          <ThumbsDown className="mr-2 h-4 w-4" /> Reject
                        </Button>
                      </DialogTrigger>
                    </>
                  )}
                  {(status === "Not Uploaded" || status === "Rejected" || status === "Verified" || status === "Expired") && (
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" onClick={() => { setUploadingDoc(item); setSelectedFile(null); }}>
                        {latestVersion ? 'Upload New Version' : 'Upload'}
                      </Button>
                    </DialogTrigger>
                  )}
                </div>
              </div>
              <DialogContent className="sm:max-w-md">
                 {verifyingDoc && verifyingDoc.docId === item.id ? (
                    <>
                    <DialogHeader>
                        <DialogTitle>Reject Document</DialogTitle>
                        <DialogDescription>
                        Please provide a reason for rejecting this document. This will be visible to the uploader.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                        <Textarea 
                            placeholder="e.g., Document is blurry, incorrect document type..."
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                        />
                    </div>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button type="button" variant="outline">Cancel</Button>
                        </DialogClose>
                        <DialogClose asChild>
                            <Button variant="destructive" onClick={() => handleVerification(verifyingDoc.docId, verifyingDoc.version, "Rejected")} disabled={!rejectionReason}>
                                Confirm Rejection
                            </Button>
                        </DialogClose>
                    </DialogFooter>
                    </>
                ) : historyDoc && historyDoc.id === item.id ? (
                    <>
                    <DialogHeader>
                        <DialogTitle>Version History: {historyDoc.name}</DialogTitle>
                        <DialogDescription>Review all uploaded versions of this document.</DialogDescription>
                    </DialogHeader>
                    <div className="py-4 space-y-4 max-h-[60vh] overflow-y-auto">
                        {[...documentStates[historyDoc.id].versions].reverse().map(version => (
                            <div key={version.version} className="p-3 border rounded-md">
                                <div className="flex justify-between items-center">
                                    <p className="font-semibold">Version {version.version}</p>
                                    {getStatusBadge(version.status)}
                                </div>
                                <p className="text-sm text-muted-foreground mt-1">Uploaded by {version.uploadedBy} on {version.uploadDate}</p>
                                <p className="text-sm font-mono mt-1">{version.fileName}</p>
                                {version.status === 'Rejected' && version.rejectionReason && (
                                    <p className="text-sm text-red-600 mt-1">Reason: {version.rejectionReason}</p>
                                )}
                                <div className="mt-2">
                                    <Button variant="outline" size="sm">Download</Button>
                                </div>
                            </div>
                        ))}
                    </div>
                    </>
                ) : (
                    <>
                    <DialogHeader>
                        <DialogTitle>Upload: {uploadingDoc?.name}</DialogTitle>
                        <DialogDescription>
                            {uploadingDoc?.description}
                            <p className="text-xs text-muted-foreground mt-2">Supported formats: PDF, JPG, PNG (max. 50MB)</p>
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div 
                            className="relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100"
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => { e.preventDefault(); if (e.dataTransfer.files) setSelectedFile(e.dataTransfer.files[0]); }}
                        >
                            <UploadCloud className="w-10 h-10 text-gray-500" />
                            <p className="mt-2 text-sm text-muted-foreground">
                                <span className="font-semibold">Click to upload</span> or drag and drop
                            </p>
                            <p className="text-xs text-muted-foreground">
                                PDF, JPG, PNG (max. 50MB)
                            </p>
                            <Input id="file-upload" type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handleFileSelect} accept=".pdf,.jpg,.jpeg,.png"/>
                        </div>
                        
                        {selectedFile && (
                            <div className="relative rounded-lg border p-4 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <FileIcon className="h-6 w-6 text-primary" />
                                    <div>
                                        <p className="text-sm font-medium">{selectedFile.name}</p>
                                        <p className="text-xs text-muted-foreground">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                                    </div>
                                </div>
                                <Button variant="ghost" size="icon" onClick={() => setSelectedFile(null)}>
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                        )}
                    </div>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button type="button" variant="outline">Cancel</Button>
                        </DialogClose>
                        <DialogClose asChild>
                            <Button onClick={handleUpload} disabled={!selectedFile}>Upload & Save</Button>
                        </DialogClose>
                    </DialogFooter>
                    </>
                )}
              </DialogContent>
            </Dialog>
          );
        })}
      </CardContent>
    </Card>
  );
}
