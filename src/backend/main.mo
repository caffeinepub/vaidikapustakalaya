import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Order "mo:core/Order";
import Time "mo:core/Time";
import Int "mo:core/Int";
import Text "mo:core/Text";
import Storage "blob-storage/Storage";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";
import MixinStorage "blob-storage/Mixin";



actor {
  let accessControlState = AccessControl.initState();
  let pdfs = Map.empty<Text, PDF>();

  include MixinAuthorization(accessControlState);
  include MixinStorage();

  type PDF = {
    id : Text;
    title : Text;
    description : Text;
    uploadDate : Time.Time;
    uploader : Principal;
    blob : Storage.ExternalBlob;
    category : Text;
  };

  module PDF {
    public func compare(pdf1 : PDF, pdf2 : PDF) : Order.Order {
      Text.compare(pdf1.title, pdf2.title);
    };

    public func compareByUploadDate(pdf1 : PDF, pdf2 : PDF) : Order.Order {
      switch (Int.compare(pdf1.uploadDate, pdf2.uploadDate)) {
        case (#greater) { #less };
        case (#less) { #greater };
        case (#equal) { #equal };
      };
    };
  };

  public shared ({ caller }) func uploadPDF(
    id : Text,
    title : Text,
    description : Text,
    blob : Storage.ExternalBlob,
    category : Text,
  ) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    let pdf : PDF = {
      id;
      title;
      description;
      uploadDate = Time.now();
      uploader = caller;
      blob;
      category;
    };
    pdfs.add(id, pdf);
  };

  public shared ({ caller }) func deletePDF(id : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    switch (pdfs.get(id)) {
      case (null) { Runtime.trap("PDF does not exist") };
      case (_pdf) {
        pdfs.remove(id);
      };
    };
  };

  public query ({ caller }) func listPDFs() : async [PDF] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view PDFs");
    };
    pdfs.values().toArray().sort();
  };

  public query ({ caller }) func listPDFsByUploadDate() : async [PDF] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view PDFs");
    };
    pdfs.values().toArray().sort(PDF.compareByUploadDate);
  };

  public query ({ caller }) func getPDF(id : Text) : async PDF {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view PDFs");
    };
    switch (pdfs.get(id)) {
      case (null) { Runtime.trap("PDF does not exist") };
      case (?pdf) { pdf };
    };
  };

  public query ({ caller }) func getPDFBlob(id : Text) : async Storage.ExternalBlob {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view PDFs");
    };
    switch (pdfs.get(id)) {
      case (null) { Runtime.trap("PDF does not exist") };
      case (?pdf) { pdf.blob };
    };
  };

  public query ({ caller }) func searchPDFsByTitle(searchTerm : Text) : async [PDF] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view PDFs");
    };
    let results = pdfs.values().toArray().filter(
      func(pdf : PDF) : Bool {
        pdf.title.contains(#text (searchTerm));
      }
    );
    results;
  };

  public query ({ caller }) func listCategories() : async [Text] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view PDFs");
    };
    let categories : [Text] = pdfs.values().toArray().map(
      func(pdf) { pdf.category }
    );
    var uniqueCategories : [Text] = [];
    for (category in categories.values()) {
      if (uniqueCategories.find(func(c) { c == category }) == null) {
        uniqueCategories := uniqueCategories.concat([category]);
      };
    };
    uniqueCategories;
  };

  public query ({ caller }) func listPDFsByCategory(category : Text) : async [PDF] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view PDFs");
    };
    let results = pdfs.values().toArray().filter(
      func(pdf : PDF) : Bool {
        pdf.category == category;
      }
    );
    results;
  };
};
