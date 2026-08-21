from pymongo import MongoClient
from utils.config import settings
from rag.chroma import get_knowledge_collection, get_regulations_collection

def audit():
    print("=================================================");
    print("   EASITEX DATA SOURCES & KNOWLEDGE HUB AUDIT");
    print("=================================================\n");

    # 1. MongoDB Database Audit
    client = MongoClient(settings.MONGO_URI)
    db = client.get_database("test")

    # Knowledge Articles
    knowledge_col = db["knowledgearticles"]
    k_articles = list(knowledge_col.find({}, {"title": 1, "category": 1, "region": 1, "industry": 1}))
    print(f"1. MongoDB Knowledge Hub Articles: {len(k_articles)} items")
    for idx, a in enumerate(k_articles, 1):
        print(f"   [{idx}] {a.get('title')} (Category: {a.get('category')}, Region: {a.get('region')})")

    # Regulations
    reg_col = db["regulations"]
    regulations = list(reg_col.find({}, {"title": 1, "regulationCode": 1, "region": 1, "industry": 1}))
    print(f"\n2. MongoDB Sustainability Regulations: {len(regulations)} items")
    for idx, r in enumerate(regulations, 1):
        print(f"   [{idx}] {r.get('title')} (Code: {r.get('regulationCode')}, Region: {r.get('region')})")

    # 3. ChromaDB Vector Collections Audit
    k_collection = get_knowledge_collection()
    r_collection = get_regulations_collection()

    k_count = k_collection.count()
    r_count = r_collection.count()

    print(f"\n3. ChromaDB Vector Store Chunks:")
    print(f"   • Collection 'knowledge_hub': {k_count} vector chunks indexed")
    print(f"   • Collection 'regulations': {r_count} vector chunks indexed")

    # 4. Company Operational Data Coverage
    print(f"\n4. Company Operational Context Coverage:")
    print("   • Company Assessment Profile (Section 1-4: Profile, Products, Manufacturing, Certifications)")
    print("   • Compliance Dashboard Rules (Scoring, Regulation Applicability, Missing Requirements, Recommendations)")
    print("   • 90-Day Action Plan Rules (Deterministic Task Generator, Timeline Generator, Priorities)")
    print("   • ISO 14040/14044 LCA Emission Factors (Carbon, Water, Energy, Transport, Packaging)")
    print("   • Digital Product Passport Data Schema (GTIN, Materials, Traceability Score, QR Links)")

if __name__ == "__main__":
    audit()
