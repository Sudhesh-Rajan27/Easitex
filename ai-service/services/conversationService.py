import uuid
from typing import List, Dict, Any, Optional
from datetime import datetime
from pymongo import MongoClient
from utils.config import settings

_mongo_client = None

def get_mongo_collection():
    global _mongo_client
    if _mongo_client is None:
        _mongo_client = MongoClient(settings.MONGO_URI)
    try:
        db = _mongo_client.get_default_database()
    except Exception:
        db = _mongo_client["test"]
    return db["chats"]

class ConversationService:
    def __init__(self):
        try:
            self.collection = get_mongo_collection()
        except Exception:
            self.collection = None
            self._in_memory_chats = {}

    def save_message(self, user_id: str, conversation_id: str, role: str, message: str) -> None:
        doc = {
            "userId": user_id,
            "conversationId": conversation_id,
            "role": role,
            "message": message,
            "timestamp": datetime.utcnow()
        }
        if self.collection is not None:
            try:
                self.collection.insert_one(doc)
                return
            except Exception:
                pass
        
        # Fallback to in-memory store
        if conversation_id not in self._in_memory_chats:
            self._in_memory_chats[conversation_id] = []
        self._in_memory_chats[conversation_id].append(doc)

    def get_recent_history(self, user_id: str, conversation_id: str, limit: int = 10) -> List[Dict[str, Any]]:
        if self.collection is not None:
            try:
                cursor = self.collection.find(
                    {"conversationId": conversation_id}
                ).sort("timestamp", 1).limit(limit)
                
                return [
                    {
                        "role": doc.get("role"),
                        "message": doc.get("message"),
                        "timestamp": doc.get("timestamp").isoformat() if isinstance(doc.get("timestamp"), datetime) else doc.get("timestamp")
                    }
                    for doc in cursor
                ]
            except Exception:
                pass

        # In-memory fallback
        chats = self._in_memory_chats.get(conversation_id, [])
        return [
            {
                "role": c.get("role"),
                "message": c.get("message"),
                "timestamp": c.get("timestamp").isoformat() if isinstance(c.get("timestamp"), datetime) else c.get("timestamp")
            }
            for c in chats[-limit:]
        ]

    def get_user_conversations(self, user_id: str, limit: int = 20) -> List[Dict[str, Any]]:
        """
        Returns a list of distinct conversations for a user,
        each with conversationId, messageCount, lastMessage, lastTimestamp.
        """
        if self.collection is not None:
            try:
                # Aggregate distinct conversation IDs for this user
                pipeline = [
                    {"$match": {"userId": user_id}},
                    {"$sort": {"timestamp": 1}},
                    {"$group": {
                        "_id": "$conversationId",
                        "messageCount": {"$sum": 1},
                        "lastMessage": {"$last": "$message"},
                        "lastTimestamp": {"$last": "$timestamp"},
                    }},
                    {"$sort": {"lastTimestamp": -1}},
                    {"$limit": limit},
                ]
                results = list(self.collection.aggregate(pipeline))
                return [
                    {
                        "conversationId": r["_id"],
                        "messageCount": r["messageCount"],
                        "lastMessage": (r.get("lastMessage") or "")[:120],
                        "lastTimestamp": (
                            r["lastTimestamp"].isoformat()
                            if isinstance(r.get("lastTimestamp"), datetime)
                            else str(r.get("lastTimestamp", ""))
                        ),
                    }
                    for r in results
                ]
            except Exception:
                pass

        # In-memory fallback
        convos = {}
        for conv_id, msgs in self._in_memory_chats.items():
            user_msgs = [m for m in msgs if True]  # all belong to one user in-memory
            if user_msgs:
                convos[conv_id] = {
                    "conversationId": conv_id,
                    "messageCount": len(user_msgs),
                    "lastMessage": (user_msgs[-1].get("message") or "")[:120],
                    "lastTimestamp": (
                        user_msgs[-1]["timestamp"].isoformat()
                        if isinstance(user_msgs[-1].get("timestamp"), datetime)
                        else str(user_msgs[-1].get("timestamp", ""))
                    ),
                }
        return sorted(convos.values(), key=lambda x: x["lastTimestamp"], reverse=True)[:limit]

    def delete_conversation(self, user_id: str, conversation_id: str) -> bool:
        if self.collection is not None:
            try:
                result = self.collection.delete_many({"conversationId": conversation_id, "userId": user_id})
                return result.deleted_count > 0
            except Exception:
                pass
        
        if conversation_id in self._in_memory_chats:
            del self._in_memory_chats[conversation_id]
            return True
        return False

conversation_service = ConversationService()
