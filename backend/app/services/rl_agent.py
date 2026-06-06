import json
import random
from typing import Dict, Any

class MockRLAgent:
    """
    A simulated Reinforcement Learning agent (acting like a PPO/DQN model).
    In production, this would use TensorFlow or PyTorch to update weights based on user reward signals.
    """
    def __init__(self):
        self.state_space = ["face_shape", "undertone", "emotion"]
        self.action_space = ["foundation", "lips", "eye_makeup", "blush", "contouring"]
        # Simulated Q-table/Weights
        self.knowledge_base = {}

    def get_state_key(self, face_shape: str, undertone: str, emotion: str) -> str:
        return f"{face_shape}_{undertone}_{emotion}"

    def update_policy(self, user_id: int, face_shape: str, undertone: str, emotion: str, action: str, reward: float):
        """
        Updates the policy based on user interaction.
        reward: +1.0 for saving/buying, -1.0 for rejecting/undoing.
        """
        state = self.get_state_key(face_shape, undertone, emotion)
        
        if state not in self.knowledge_base:
            self.knowledge_base[state] = {a: 0.0 for a in self.action_space}
            
        # Q-learning style update equation simulation
        learning_rate = 0.1
        current_value = self.knowledge_base[state].get(action, 0.0)
        
        # Q(s,a) = Q(s,a) + alpha * (reward - Q(s,a))
        new_value = current_value + learning_rate * (reward - current_value)
        self.knowledge_base[state][action] = new_value
        
        print(f"RL Agent updated policy for {state} -> {action}. New Weight: {new_value:.3f}")
        return True

    def get_personalized_adjustment(self, face_shape: str, undertone: str, emotion: str) -> Dict[str, Any]:
        """
        Returns adjustments to the base recommendations based on learned weights.
        """
        state = self.get_state_key(face_shape, undertone, emotion)
        adjustments = {}
        
        if state in self.knowledge_base:
            # Find the action with the highest learned weight
            best_action = max(self.knowledge_base[state].items(), key=lambda x: x[1])
            if best_action[1] > 0.5:
                adjustments["rl_insight"] = f"Users with {state} strongly prefer adjustments to {best_action[0]}."
                
        # Simulate an RL exploration insight
        if random.random() > 0.8:
            adjustments["exploration_suggestion"] = "Try a bold neon liner! We are testing this trend for your profile."
            
        return adjustments

# Global singleton instance
rl_agent = MockRLAgent()
